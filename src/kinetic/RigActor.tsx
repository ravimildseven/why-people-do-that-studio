import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {Person, Look, Expression, Pose, POSES, Arm, INK} from '../kit/Person';

// In-house acting with the code rig (route 1 of the clip plan, library/CLIPS.md): no generated video.
// A performance is a list of keyframes; arms ease between poses, the face switches on its keyframe,
// and every actor breathes, blinks and can nod, shake its head, tilt, and lip-sync to a narration envelope.

export type Key = {at: number; pose?: Pose; e?: Expression; arms?: {L: Arm; R: Arm}};
export type Gesture = {at: number; dur: number; kind: 'nod' | 'shake' | 'tilt' | 'bounce' | 'wave' | 'yawn'};

const ease = Easing.inOut(Easing.cubic);
const lerpArm = (a: Arm, b: Arm, k: number): Arm => ({upper: a.upper + (b.upper - a.upper) * k, fore: a.fore + (b.fore - a.fore) * k, hand: k < 0.5 ? a.hand : b.hand});

// resolve the keyframes at frame f: current expression + eased arms (10-frame blends)
const resolve = (keys: Key[], f: number) => {
  let i = 0;
  keys.forEach((k, j) => { if (f >= k.at) i = j; });
  const cur = keys[i];
  const prev = keys[Math.max(0, i - 1)];
  const armsOf = (k: Key) => k.arms ?? POSES[k.pose ?? 'rest'];
  const blend = ease(Math.min(1, Math.max(0, (f - cur.at) / 10)));
  const A = armsOf(prev), B = armsOf(cur);
  const arms = i === 0 ? B : {L: lerpArm(A.L, B.L, blend), R: lerpArm(A.R, B.R, blend)};
  let e: Expression = 'neutral';
  keys.forEach((k) => { if (f >= k.at && k.e) e = k.e; });
  return {arms, e};
};

// blink every ~2.8 s, offset per actor so a cast never blinks in sync
export const blinkFor = (f: number, seed = 0) => {
  const c = (f + seed * 37) % 84;
  return c >= 80 ? [0.6, 1, 1, 0.5][c - 80] : 0;
};

const gestureAt = (gs: Gesture[], f: number) => {
  let nod = 0, rot = 0, dy = 0, waveArm = 0, yawn = 0;
  gs.forEach((g) => {
    const t = (f - g.at) / g.dur;
    if (t < 0 || t > 1) return;
    const env = Math.sin(Math.PI * t);
    if (g.kind === 'nod') nod += 0.5 * Math.abs(Math.sin(t * Math.PI * 2)) * env;
    if (g.kind === 'shake') rot += 7 * Math.sin(t * Math.PI * 6) * env;
    if (g.kind === 'tilt') rot += 6 * env;
    if (g.kind === 'bounce') dy -= 26 * Math.abs(Math.sin(t * Math.PI * 2));
    if (g.kind === 'wave') waveArm += 22 * Math.sin(t * Math.PI * 6) * env;
    // yawn: opens over the first quarter, holds wide with a little shake, closes over the last quarter
    if (g.kind === 'yawn') {
      const y = t < 0.25 ? ease(t / 0.25) : t > 0.75 ? ease((1 - t) / 0.25) : 1;
      yawn = Math.max(yawn, y * (0.94 + 0.06 * Math.sin(t * Math.PI * 10)));
      rot -= 4 * y;
    }
  });
  return {nod, rot, dy, waveArm, yawn};
};

// mouth openness from a narration line's per-frame envelope (public/vo/<ep>/lines.json), only inside [from, to)
export const talkFrom = (f: number, start: number, mouth: number[], from = start, to = start + mouth.length) =>
  f >= from && f < to ? mouth[f - start] ?? 0 : 0;

// Full figure. (x, y) = feet. Scale 1 ≈ 720 px tall.
export const RigFigure: React.FC<{look: Look; id: string; x: number; y: number; s: number; keys: Key[]; gestures?: Gesture[]; talk?: number; seed?: number; lookAt?: [number, number]}> = ({look, id, x, y, s, keys, gestures = [], talk = 0, seed = 0, lookAt}) => {
  const f = useCurrentFrame();
  const {arms, e} = resolve(keys, f);
  const g = gestureAt(gestures, f);
  const breathe = 1 + 0.012 * Math.sin(f / 14);
  const R = {...arms.R, upper: arms.R.upper + g.waveArm * 0.3, fore: arms.R.fore + g.waveArm};
  return (
    <g transform={`translate(${x} ${y + g.dy}) scale(${s} ${s * breathe}) rotate(${g.rot * 0.35} 0 -360)`}>
      <Person look={look} idPrefix={id} expression={e} arms={{L: arms.L, R}} blink={blinkFor(f, seed)} nod={g.nod} talk={talk} yawn={g.yawn} lookAt={lookAt} />
    </g>
  );
};

// Head in a round badge (pops in with a spring), for reactions. Same keyframes, faces only.
export const RigBadge: React.FC<{look: Look; id: string; cx: number; cy: number; r: number; from: number; keys: Key[]; gestures?: Gesture[]; talk?: number; bg?: string; seed?: number; lookAt?: [number, number]; glassesDrop?: number}> = ({look, id, cx, cy, r, from, keys, gestures = [], talk = 0, bg = '#1b2045', seed = 0, lookAt, glassesDrop = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (f < from) return null;
  const pop = spring({frame: f - from, fps, config: {damping: 11, stiffness: 180}});
  const {e} = resolve(keys, f);
  const g = gestureAt(gestures, f);
  const k = r / 185; // whole head (hair, bun, chin) fits inside the ring
  return (
    <g transform={`translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`}>
      <circle cx={cx} cy={cy} r={r} fill={bg} />
      <clipPath id={id + 'c'}><circle cx={cx} cy={cy} r={r - 4} /></clipPath>
      <g clipPath={`url(#${id}c)`}>
        <g transform={`translate(${cx} ${cy + r * 0.12 + g.dy * k + g.nod * 30 * k}) rotate(${g.rot}) scale(${k}) translate(0 468)`}>
          <Person look={look} idPrefix={id} expression={e} headOnly blink={blinkFor(f, seed)} talk={talk} yawn={g.yawn} lookAt={lookAt} glassesDrop={glassesDrop} />
        </g>
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth={10} />
    </g>
  );
};
