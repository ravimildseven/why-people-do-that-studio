import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {AAJI, DEV, NEIGHBOUR_A, NEIGHBOUR_B} from '../cast';
import {INK, Look} from '../kit/Person';
import {RigFigure, Key, Gesture} from '../kinetic/RigActor';
import {Layer3D, Cam, cam, lerpCam, ease, project, pxHeight, Lights, V3, lerpC} from '../three/kit';
import {GlbModel, PartXf, group} from '../three/GlbModel';
import {TitleHint} from './ParableKit';
import {WordCaption, chunkLine} from './Caption';
import lines from '../../public/vo/p05/lines.json';
import devLines from '../../public/vo/p05-dev/lines.json';

// P05 "The Oil Aaji Throws Away": parable #5, reused frying oil (episodes/p05-reused-oil/SCRIPT.md).
// World: Aaji's kitchen corner, modelled in Sculta (episodes/p05-reused-oil/kitchen-test/sculta/kitchen.sculta →
// public/kitchen-test/kitchen.glb) and restyled in the channel look by GlbModel. Props animate through per-part
// overrides (oil colour and level, jars, kadai, strainer). The cast stays the 2D rig, projected into each shot;
// close-up inserts show a sleeve + hand in the character's colours pinned to the moving 3D object.
// Frames 0–29 are a static hook hold (the thumbnail); the narration starts after it.

type N = 'N01' | 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08' | 'N09' | 'N10' | 'N11' | 'N12' | 'N13' | 'N14' | 'N15' | 'N16' | 'N17' | 'N18' | 'N19' | 'N20';
const IDS = Array.from({length: 20}, (_, i) => `N${String(i + 1).padStart(2, '0')}`) as N[];
type Line = {seconds: number; frames: number; mouth: number[]};
const LINES = {...(lines as Record<string, Line>), ...(devLines as Record<string, Line>)} as Record<N, Line>;
const DEV_LINES: N[] = ['N04'];
export const TEXT: Record<N, string> = {
  N01: 'Aaji strains her frying oil, uses it once or twice, then lets it go.',
  N02: 'Even when it still looks good.',
  N03: "Dev's oil goes back in the jar. For the fifth time.",
  N04: 'Oil is oil. Why waste?',
  N05: 'And his pakoras still come out golden.',
  N06: "The whole street laughs at Aaji's waste.",
  N07: 'She keeps letting it go.',
  N08: 'But every fry breaks some of the oil down into toxic compounds called aldehydes.',
  N09: 'First fry.',
  N10: 'Third fry.',
  N11: 'Fifth fry.',
  N12: 'Same jar. More of them build up every round, and they soak into the food.',
  N13: 'Aldehydes rise with every reuse.',
  N14: 'Oils like sunflower and soybean break down fastest.',
  N15: "India's food regulator advises: reuse it three times at most. Ideally, once.",
  N16: "One reuse won't poison you. It's the habit that adds up.",
  N17: 'Small batches. Strain it. Count the reuses.',
  N18: 'Dark, foaming, or smoking? Let it go.',
  N19: 'That evening, Dev quietly pours his jar out.',
  N20: "Aaji doesn't say a word. Stubborn, and right. Again.",
};
export const HOLD = 30;
// the darkening sequence (N09–N12) gets the most room: it is the visual spine
const BEAT_GAP: Partial<Record<N, number>> = {N01: HOLD + 4, N02: 6, N03: 14, N04: 6, N05: 6, N06: 14, N07: 6, N08: 16, N09: 14, N10: 30, N11: 30, N12: 30, N13: 12, N14: 6, N15: 12, N16: 12, N17: 14, N18: 8, N19: 16, N20: 14};
const START = {} as Record<N, number>;
let t0 = 0;
IDS.forEach((id) => {
  t0 += BEAT_GAP[id] ?? 6;
  START[id] = t0;
  t0 += LINES[id].frames;
});
export const P05_DURATION = t0 + 30;
const END = (id: N) => START[id] + LINES[id].frames;
const ph = (id: N, phrase: string) => {
  const i = TEXT[id].indexOf(phrase);
  if (i < 0) throw new Error(`phrase not found: ${phrase}`);
  return Math.round(START[id] + (i / TEXT[id].length) * LINES[id].frames);
};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: ease});
const talk = (f: number, id: N) => (f >= START[id] && f < END(id) ? LINES[id].mouth[f - START[id]] ?? 0 : 0);
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------- the kitchen (three.js coords, y up)
const TOP = 0.91;
const JA: V3 = [-0.43, 0.935, -1.0]; // Aaji's jar (fresh), base centre
const JD: V3 = [-0.11, 0.935, -1.0]; // Dev's jar, base centre
const JAR_H = 0.385; // base → mouth
const OIL_H = 0.318; // base → oil top when full
const KAD: V3 = [0.45, 1.028, -1.15]; // kadai base centre on the left burner
const KAD_LIP: V3 = [KAD[0] - 0.225, KAD[1] + 0.135, KAD[2]];
const KAD_HANDLE: V3 = [KAD[0] + 0.245, KAD[1] + 0.12, KAD[2]];
const OIL_Y = KAD[1] + 0.096; // kadai oil surface
const TIN: V3 = [-1.16, TOP, -1.15];
const FUNNEL_TOP: V3 = [TIN[0], TOP + 0.33, TIN[2]];
const PLATE: V3 = [0.1, TOP, -1.25];
const STRAINER: V3 = [-0.82, TOP, -1.0];
const WIN = {x: -1.52, z0: -0.33, z1: 0.53, y0: 1.15, y1: 2.05, bar: 0.035};

// oil colours: fresh → 1st fry → 3rd → 5th
const OIL = {fresh: '#f9a90f', r1: '#eaa021', r3: '#a8601a', r5: '#3b1d09'};
const mixOil = (a: string, b: string, k: number) => lerpC(a, b, k);

const EUL = (r: V3) => new THREE.Euler(...r);
// a point carried by a part transform (pivot, offset, rotation)
const carry = (p: V3, pivot: V3, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]): V3 => {
  const v = new THREE.Vector3(p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]).applyEuler(EUL(rot));
  return [v.x + pivot[0] + pos[0], v.y + pivot[1] + pos[1], v.z + pivot[2] + pos[2]];
};
// offset that puts point `p` (carried by pivot+rot) onto `target`
const placeFor = (p: V3, pivot: V3, rot: V3, target: V3): V3 => {
  const c = carry(p, pivot, [0, 0, 0], rot);
  return [target[0] - c[0], target[1] - c[1], target[2] - c[2]];
};

type JarState = {color: string; fill: number; lid?: boolean; pos?: V3; rot?: V3};
type KadaiState = {color: string; pos?: V3; rot?: V3; ladle?: boolean; pakoras?: boolean};
type W = {a: JarState; d: JarState; k: KadaiState; strainer?: V3; sky?: string; foliage?: string; plate?: boolean; plateOff?: V3};
const jarXf = (names: [string, string, string], base: V3, s: JarState): Record<string, PartXf> => ({
  ...group([names[0]], {pivot: base, pos: s.pos, rot: s.rot}),
  [names[1]]: {pivot: base, pos: s.pos, rot: s.rot, scale: [1, Math.max(0.02, s.fill), 1], color: s.color, visible: s.fill > 0.02},
  [names[2]]: {pivot: base, pos: s.pos, rot: s.rot, visible: s.lid !== false},
});
const worldXf = (w: W): Record<string, PartXf> => {
  const pak = w.k.pakoras ? {pivot: [PLATE[0], TOP, PLATE[2]] as V3, pos: [KAD[0] - PLATE[0], OIL_Y - TOP - 0.02, KAD[2] - PLATE[2]] as V3} : {};
  return {
    ...jarXf(['jar_fresh_glass', 'oil_fresh', 'lid_fresh'], JA, w.a),
    ...jarXf(['jar_dark_glass', 'oil_dark', 'lid_dark'], JD, w.d),
    ...group(['kadai', 'kadai_handles'], {pivot: KAD, pos: w.k.pos, rot: w.k.rot}),
    kadai_oil: {pivot: KAD, pos: w.k.pos, rot: w.k.rot, color: w.k.color},
    ...group(['ladle', 'ladle_bowl'], {pivot: KAD, pos: w.k.pos, rot: w.k.rot, visible: w.k.ladle !== false}),
    ...(w.strainer ? group(['strainer', 'strainer_mesh', 'strainer_handle'], {pivot: STRAINER, pos: [w.strainer[0] - STRAINER[0], w.strainer[1] - STRAINER[1], w.strainer[2] - STRAINER[2]]}) : {}),
    pakoras: w.plateOff && !w.k.pakoras ? {pos: w.plateOff} : {...pak, color: w.k.pakoras ? '#c98a2a' : undefined},
    ...(w.plate === false ? {plate: {visible: false}} : w.plateOff ? {plate: {pos: w.plateOff}} : {}),
    ...(w.sky ? {sky: {color: w.sky}} : {}),
    ...(w.foliage ? {foliage: {color: w.foliage}} : {}),
  };
};
const W0: W = {a: {color: OIL.fresh, fill: 0.85}, d: {color: OIL.r5, fill: 0.85}, k: {color: OIL.fresh}};

// ---------------------------------------------------------------- light
const DAYK: Lights = {sky: '#fff0d6', ground: '#c98a5c', hemi: 1.2, sun: '#ffe0ad', sunI: 1.75, sunPos: [3.2, 6, 5], fog: '#f2dcb8', fogNear: 80, fogFar: 160, bg: '#f2dcb8', shadowSize: 4};
const EVENING: Lights = {sky: '#ffd9b0', ground: '#9c5f45', hemi: 1.0, sun: '#ffb070', sunI: 1.5, sunPos: [4.5, 3.2, 4], fog: '#e9b48a', fogNear: 80, fogFar: 160, bg: '#e7b088', shadowSize: 4};
export const mixL = (a: Lights, b: Lights, k: number): Lights => ({
  ...b,
  sky: lerpC(a.sky, b.sky, k), ground: lerpC(a.ground, b.ground, k), hemi: a.hemi + (b.hemi - a.hemi) * k,
  sun: lerpC(a.sun, b.sun, k), sunI: a.sunI + (b.sunI - a.sunI) * k, fog: lerpC(a.fog, b.fog, k), bg: lerpC(a.bg, b.bg, k),
  sunPos: [a.sunPos[0] + (b.sunPos[0] - a.sunPos[0]) * k, a.sunPos[1] + (b.sunPos[1] - a.sunPos[1]) * k, a.sunPos[2] + (b.sunPos[2] - a.sunPos[2]) * k],
});

// ---------------------------------------------------------------- cast
export type Char = {look: Look; id: string; at: V3; h?: number; keys: Key[]; g?: Gesture[]; talk?: number; seed?: number; lookAt?: [number, number]};
const k1 = (pose: Key['pose'], e: Key['e']): Key[] => [{at: 0, pose, e}];
export const CharFig: React.FC<{ch: Char; c: Cam}> = ({ch, c}) => {
  const p = project(ch.at, c);
  if (!p.ok) return null;
  const s = pxHeight(ch.at, ch.h ?? 1.9, c) / 720;
  return <RigFigure look={ch.look} id={ch.id} x={p.x} y={p.y} s={s} keys={ch.keys} gestures={ch.g} talk={ch.talk ?? 0} seed={ch.seed ?? 0} lookAt={ch.lookAt} />;
};
// arms reaching sideways to a jar on the counter (angles from straight down, outward positive)
const REACH_R: Key['arms'] = {L: {upper: 12, fore: 6, hand: 'open'}, R: {upper: 74, fore: 58, hand: 'palm'}};
const CLUTCH_L: Key['arms'] = {L: {upper: 80, fore: 64, hand: 'fist'}, R: {upper: 30, fore: 128, hand: 'fist'}};

// ---------------------------------------------------------------- 2D overlays pinned to 3D
export const pxPerM = (p: V3, c: Cam) => pxHeight(p, 1, c);
// pour stream: tapered ribbon from a lip to a target, with moving flow lines
const Stream: React.FC<{c: Cam; a: V3; b: V3; color: string; f: number; k?: number}> = ({c, a, b, color, f, k = 1}) => {
  if (k <= 0) return null;
  const A = project(a, c), B = project([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], c);
  const w = Math.max(6, pxPerM(a, c) * 0.022);
  const mx = (A.x + B.x) / 2 + (A.x - B.x) * 0.18, my = (A.y + B.y) / 2 - Math.abs(A.x - B.x) * 0.05;
  const d = `M ${A.x} ${A.y} Q ${mx} ${my} ${B.x} ${B.y}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={w + 8} />
      <path d={d} stroke={color} strokeWidth={w} />
      <path d={d} stroke="#ffffff" strokeOpacity={0.45} strokeWidth={w * 0.25} strokeDasharray={`${w * 1.5} ${w * 3}`} strokeDashoffset={-f * w * 0.9} />
    </g>
  );
};
// sleeve + hand entering from the frame edge, ending at a 3D point (holding a handle)
export const Sleeve: React.FC<{c: Cam; at: V3; from: [number, number]; look: Look; w?: number}> = ({c, at, from, look, w = 0.1}) => {
  const H = project(at, c);
  const px = pxPerM(at, c) * w;
  const dx = H.x - from[0], dy = H.y - from[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L;
  const cx = H.x - ux * px * 0.55, cy = H.y - uy * px * 0.55; // cuff
  return (
    <g strokeLinecap="round">
      <line x1={from[0]} y1={from[1]} x2={cx} y2={cy} stroke={INK} strokeWidth={px + 12} />
      <line x1={from[0]} y1={from[1]} x2={cx} y2={cy} stroke={look.topColor} strokeWidth={px} />
      <line x1={from[0] + (cx - from[0]) * 0.5} y1={from[1] + (cy - from[1]) * 0.5} x2={cx} y2={cy} stroke={look.topShade} strokeWidth={px * 0.3} strokeOpacity={0.5} />
      <line x1={cx - ux * px * 0.12} y1={cy - uy * px * 0.12} x2={cx + ux * px * 0.05} y2={cy + uy * px * 0.05} stroke={INK} strokeWidth={px * 0.95 + 12} />
      <line x1={cx - ux * px * 0.12} y1={cy - uy * px * 0.12} x2={cx + ux * px * 0.05} y2={cy + uy * px * 0.05} stroke={look.topAccent} strokeWidth={px * 0.95} />
      <ellipse cx={H.x} cy={H.y} rx={px * 0.42} ry={px * 0.36} fill={look.skin} stroke={INK} strokeWidth={6} transform={`rotate(${(Math.atan2(uy, ux) * 180) / Math.PI} ${H.x} ${H.y})`} />
    </g>
  );
};
// aldehyde specks inside a jar's oil (or kadai): little red-orange beads, jiggling
const Specks: React.FC<{c: Cam; base: V3; n: number; f: number; fill?: number; r?: number; seed?: number; speed?: number; spread?: number}> = ({c, base, n, f, fill = 0.85, r = 0.095, seed = 0, speed = 1, spread = 0}) => (
  <g>
    {Array.from({length: Math.round(n)}).map((_, i) => {
      const j = i + seed * 100;
      const ang = rnd(j) * Math.PI * 2;
      const rr = Math.sqrt(rnd(j + 7)) * r;
      const y = base[1] + 0.02 + rnd(j + 3) * OIL_H * fill * 0.92 + 0.012 * Math.sin(f / (9 / speed) + j);
      const p = project([base[0] + Math.cos(ang) * rr + 0.01 * Math.sin(f / (11 / speed) + j * 2), y + spread * rnd(j + 5), base[2] + Math.sin(ang) * rr * 0.6 + 0.07], c);
      const s = pxPerM(base, c) * 0.0085 * (0.8 + 0.5 * rnd(j + 9));
      const pop = Math.min(1, Math.max(0, (n - i) / 1.5));
      return <circle key={i} cx={p.x} cy={p.y} r={s * pop} fill="#ff4a2b" stroke={INK} strokeWidth={Math.max(2, s * 0.35)} />;
    })}
  </g>
);
// specks travelling from a point into the food along arcs
const SpeckFlow: React.FC<{c: Cam; from: V3; to: V3; f: number; f0: number; n?: number}> = ({c, from, to, f, f0, n = 14}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const t = ((f - f0) / 50 + i / n) % 1;
      if (f < f0 + (i / n) * 30) return null;
      const lift = 0.12 * Math.sin(Math.PI * t);
      const p = project([from[0] + (to[0] - from[0]) * t + 0.03 * (rnd(i) - 0.5), from[1] + (to[1] - from[1]) * t + lift, from[2] + (to[2] - from[2]) * t], c);
      const s = pxPerM(to, c) * 0.009;
      return <circle key={i} cx={p.x} cy={p.y} r={s * (1 - 0.6 * t)} fill="#ff4a2b" stroke={INK} strokeWidth={3} opacity={t < 0.92 ? 1 : (1 - t) / 0.08} />;
    })}
  </g>
);
// frying bubbles on the kadai's oil surface
const Bubbles: React.FC<{c: Cam; f: number; n?: number; color?: string; at?: V3}> = ({c, f, n = 16, color = '#fff2c2', at}) => {
  const o = at ?? [KAD[0], OIL_Y, KAD[2]];
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const t = ((f / 14 + rnd(i) * 3) % 1);
        const ang = rnd(i + 1) * Math.PI * 2, rr = Math.sqrt(rnd(i + 2)) * 0.16;
        const p = project([o[0] + Math.cos(ang) * rr, o[1] + 0.006, o[2] + Math.sin(ang) * rr], c);
        const s = pxPerM(o, c) * 0.012 * Math.sin(Math.PI * t);
        return s > 0.5 ? <circle key={i} cx={p.x} cy={p.y} r={s} fill={color} stroke={INK} strokeWidth={2.5} /> : null;
      })}
    </g>
  );
};
// wisps rising from the kadai: steam (white) or blue-grey smoke
const Wisps: React.FC<{c: Cam; f: number; color: string; k?: number; n?: number; at?: V3}> = ({c, f, color, k = 1, n = 5, at}) => {
  if (k <= 0) return null;
  const o = at ?? [KAD[0], OIL_Y, KAD[2]];
  return (
    <g fill="none" stroke={color} strokeLinecap="round" opacity={k}>
      {Array.from({length: n}).map((_, i) => {
        const q = ((f / 40 + i / n) % 1);
        const x = o[0] + (i - (n - 1) / 2) * 0.06;
        const a = project([x, o[1] + 0.05 + q * 0.45, o[2]], c);
        const b = project([x, o[1] + 0.2 + q * 0.45, o[2]], c);
        const len = a.y - b.y, wv = len * 0.18;
        const sw = Math.max(5, pxPerM(o, c) * 0.02);
        return <path key={i} d={`M ${a.x} ${a.y} q ${wv} ${-len / 4} 0 ${-len / 2} q ${-wv} ${-len / 4} 0 ${-len / 2}`} strokeWidth={sw} opacity={0.75 * Math.sin(Math.PI * q)} />;
      })}
    </g>
  );
};
// tough foam on the oil surface
const Foam: React.FC<{c: Cam; f: number; k: number}> = ({c, f, k}) => (
  <g opacity={k}>
    {Array.from({length: 26}).map((_, i) => {
      const ang = rnd(i + 40) * Math.PI * 2, rr = Math.sqrt(rnd(i + 41)) * 0.17;
      const p = project([KAD[0] + Math.cos(ang) * rr, OIL_Y + 0.008, KAD[2] + Math.sin(ang) * rr], c);
      const s = pxPerM(KAD, c) * (0.012 + 0.012 * rnd(i + 42)) * (0.9 + 0.1 * Math.sin(f / 6 + i));
      return <circle key={i} cx={p.x} cy={p.y} r={s} fill="#efe6c8" stroke={INK} strokeWidth={2.5} />;
    })}
  </g>
);
// tally marks floating above a jar (groups of five with a slash)
const Tally: React.FC<{c: Cam; at: V3; n: number; color?: string}> = ({c, at, n, color = '#ffffff'}) => {
  if (n <= 0) return null;
  const p = project(at, c);
  const s = pxPerM(at, c) * 0.0011;
  const marks = Math.min(5, Math.floor(n));
  const w = (Math.min(4, marks) - 1) * 26;
  return (
    <g transform={`translate(${p.x - (w * s) / 2} ${p.y}) scale(${s})`} strokeLinecap="round">
      {Array.from({length: Math.min(4, marks)}).map((_, i) => (
        <g key={i}>
          <line x1={i * 26} y1={-40} x2={i * 26} y2={40} stroke={INK} strokeWidth={20} />
          <line x1={i * 26} y1={-40} x2={i * 26} y2={40} stroke={color} strokeWidth={9} />
        </g>
      ))}
      {marks >= 5 && (
        <g>
          <line x1={-18} y1={30} x2={w + 18} y2={-30} stroke={INK} strokeWidth={20} />
          <line x1={-18} y1={30} x2={w + 18} y2={-30} stroke="#ff6b4a" strokeWidth={9} />
        </g>
      )}
    </g>
  );
};
// round chip next to the jar in the darkening sequence ("1st FRY")
const FryChip: React.FC<{x: number; y: number; text: string; k: number; color: string}> = ({x, y, text, k, color}) => (
  <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}>
    <rect x={-150} y={-52} width={300} height={104} rx={52} fill="rgba(16,18,42,0.94)" stroke={INK} strokeWidth={6} />
    <circle cx={-96} cy={0} r={24} fill={color} stroke="#ffffff" strokeWidth={4} />
    <text x={22} y={18} textAnchor="middle" fontFamily="InterBlack" fontSize={50} fill="#ffffff">{text}</text>
  </g>
);
// fact card pinned to an object (kept inside x 70–930, above the caption band)
const Card: React.FC<{c: Cam; at: V3; from: number; f: number; lines: string[]; small?: string; source: string; y: number; accent?: string}> = ({c, at, from, f, lines: L, small, source, y, accent = '#ffd166'}) => {
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  const pop = 0.6 + 0.4 * (1 - Math.pow(1 - k, 3)) + 0.05 * Math.sin(Math.min(1, (f - from) / 12) * Math.PI);
  const b = project(at, c);
  const h = 70 + L.length * 82 + (small ? 52 : 0) + 44;
  return (
    <g opacity={k}>
      <line x1={b.x} y1={b.y} x2={500} y2={y + h / 2} stroke="#ffffff" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
      <circle cx={b.x} cy={b.y} r={12} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <g transform={`translate(500 ${y + h / 2}) scale(${pop}) translate(-500 ${-(y + h / 2)})`}>
        <rect x={80} y={y} width={840} height={h} rx={40} fill="rgba(16,18,42,0.95)" stroke={INK} strokeWidth={7} />
        {L.map((t, i) => (
          <text key={i} x={500} y={y + 100 + i * 82} textAnchor="middle" fontFamily="InterBlack" fontSize={70} fill={i === 0 ? accent : '#ffffff'} letterSpacing={-1}>{t}</text>
        ))}
        {small && <text x={500} y={y + 100 + L.length * 82 - 14} textAnchor="middle" fontFamily="InterSB" fontSize={36} fill="#c9d3e8">{small}</text>}
        <text x={500} y={y + h - 30} textAnchor="middle" fontFamily="InterSB" fontSize={28} fill="#8f9bb8">{source}</text>
      </g>
    </g>
  );
};
export function Sparkles({c, f, pts, s = 1}: {c: Cam; f: number; pts: V3[]; s?: number}) {
  return (
    <g>
      {pts.map((pt, i) => {
        const p = project(pt, c);
        const k = (0.5 + 0.5 * Math.abs(Math.sin(f / 7 + i * 1.7))) * s;
        return <path key={i} d="M 0 -40 L 10 -10 L 40 0 L 10 10 L 0 40 L -10 10 L -40 0 L -10 -10 Z" fill="#ffffff" stroke={INK} strokeWidth={4} transform={`translate(${p.x} ${p.y}) scale(${k})`} />;
      })}
    </g>
  );
}
// window panes (for clipping the neighbours outside to the glass)
const paneClip = (c: Cam) => {
  const zm = (WIN.z0 + WIN.z1) / 2, ym = (WIN.y0 + WIN.y1) / 2, b = WIN.bar / 2;
  const quads: [number, number, number, number][] = [[WIN.z0, zm - b, ym + b, WIN.y1], [zm + b, WIN.z1, ym + b, WIN.y1], [WIN.z0, zm - b, WIN.y0, ym - b], [zm + b, WIN.z1, WIN.y0, ym - b]];
  return quads.map(([za, zb, ya, yb]) => [[za, ya], [zb, ya], [zb, yb], [za, yb]].map(([z, y]) => project([WIN.x, y, z], c)).map((p) => `${p.x},${p.y}`).join(' '));
};

// ---------------------------------------------------------------- shots
type Shot = {
  from: number;
  cam: [Cam, Cam];
  L?: Lights | ((f: number, k: number) => Lights);
  w?: (f: number, k: number) => Partial<W>;
  chars?: (f: number) => Char[];
  front?: boolean; // counter, jars and stove drawn again in a FRONT 3D layer, over the characters (who stand behind)
  outside?: (f: number) => Char[]; // seen through the window, clipped to the panes
  fx?: (f: number, c: Cam, k: number, w: W) => React.ReactNode;
};
// camera on a sphere around a target: yaw 0 = straight from the front (+z), + = from the right; pitch + = from above
export const orbit = (t: V3, dist: number, yaw: number, pitch: number, fov = 40): Cam => {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return cam([t[0] + dist * Math.sin(y) * Math.cos(p), t[1] + dist * Math.sin(p), t[2] + dist * Math.cos(y) * Math.cos(p)], t, fov);
};
// what stays out of the FRONT layer (everything behind the people at the counter)
const FRONT_HIDE = /^(back_wall|side_wall|floor|grout|splash|splash_grout|shelf_\d|brackets|spice_.*|dabbas|plum_jar|plates_stack|rail|rail_mounts|utensil_.*|string|onions|garlic|window_.*|sill|sky|foliage|pot|plant|skirting)$/;
const C = {
  twoIso: cam([1.6, 3.1, 6.6], [0.1, 0.98, -0.5], 40),
  strainA: orbit([-0.22, 1.36, -1.0], 1.95, -14, 10),
  strainD: orbit([0.0, 1.36, -1.0], 1.95, -14, 10),
  jars: orbit([-0.27, 1.27, -1.0], 1.6, 0, 6),
  tin: orbit([-0.92, 1.42, -1.08], 1.65, 14, 6),
  jarD: cam([0.02, 1.25, -0.1], [-0.11, 1.12, -1.0], 40),
  stove: orbit([KAD[0], KAD[1] + 0.08, KAD[2]], 1.15, 8, 34),
  plate: orbit([PLATE[0], TOP + 0.04, PLATE[2]], 0.85, 4, 50),
  window: orbit([-0.6, 1.3, 0.3], 3.4, 55, 4),
};
// hook: both of them behind the counter, each with a hand on their jar (counter + jars in the FRONT layer)
const HOOK_UP = 0.45; // they stand on the step behind the counter; feet never show
const AAJI_HOOK: V3 = [-0.72, HOOK_UP, -1.36];
const DEV_HOOK: V3 = [0.06, HOOK_UP, -1.36];
const HOOK_A = orbit([-0.26, 1.5, -1.0], 3.05, 0, 4, 52);
const HOOK_A2 = orbit([-0.26, 1.48, -1.0], 2.9, 0, 4, 52);
const HOOK_B = orbit([-0.27, 1.16, -1.0], 1.85, 0, 9, 40);
const ARM_AAJI: Key['arms'] = {L: {upper: 10, fore: 4, hand: 'open'}, R: {upper: 40, fore: -88, hand: 'palm'}};
const ARM_DEV: Key['arms'] = {L: {upper: 30, fore: -100, hand: 'fist'}, R: {upper: 12, fore: 20, hand: 'fist'}};
const hookChars = (talkDev = 0): Char[] => [
  {look: AAJI, id: 'ha', at: AAJI_HOOK, keys: [{at: 0, pose: 'rest', e: 'neutral', arms: ARM_AAJI}], seed: 1, lookAt: [0.4, 0.5]},
  {look: DEV, id: 'hd', at: DEV_HOOK, keys: [{at: 0, pose: 'rest', e: 'sideEye', arms: ARM_DEV}], talk: talkDev, seed: 5},
];
const pourKadai = (target: V3, rz: number) => ({rot: [0, 0, rz] as V3, pos: placeFor(KAD_LIP, KAD, [0, 0, rz], target), ladle: false});
const pourJar = (base: V3, target: V3, rz: number) => {
  const mouth: V3 = [base[0], base[1] + JAR_H, base[2]];
  return {rot: [0, 0, rz] as V3, pos: placeFor(mouth, base, [0, 0, rz], target), lid: false};
};
const scaleP = (p: {pos: V3}, k: number): V3 => [p.pos[0] * k, p.pos[1] * k, p.pos[2] * k];
const mouthOf = (base: V3, s: JarState): V3 => carry([base[0], base[1] + JAR_H, base[2]], base, s.pos, s.rot);
const lipOf = (k: KadaiState): V3 => carry(KAD_LIP, KAD, k.pos, k.rot);
const handleOf = (k: KadaiState): V3 => carry(KAD_HANDLE, KAD, k.pos, k.rot);
const SOAK_OFF: V3 = [0.1, 0, 0.3]; // N12 only: the plate brought beside Dev's jar
const OVER_FUNNEL: V3 = [FUNNEL_TOP[0] + 0.02, FUNNEL_TOP[1] + 0.06, FUNNEL_TOP[2]];

// a kadai poured through the strainer into a jar (the strainer rests on the jar mouth)
const strainShot = (from: number, jar: 'a' | 'd', c: [Cam, Cam], oil: string, look: Look, f0: number, fillTo: number): Shot => {
  const base = jar === 'a' ? JA : JD;
  return {
    from, cam: c,
    w: (f) => {
      const k = ramp(f, f0 - 6, f0 + 10);
      const p = pourKadai([base[0] + 0.06, base[1] + JAR_H + 0.17, base[2]], 1.0 * k);
      const s: JarState = {color: oil, fill: 0.3 + (fillTo - 0.3) * ramp(f, f0 + 8, f0 + 60), lid: false};
      return {[jar]: s, k: {color: oil, rot: p.rot, pos: scaleP(p, k), ladle: false}, strainer: [base[0], base[1] + JAR_H + 0.02, base[2]]} as Partial<W>;
    },
    fx: (f, cc, _k, w) => (
      <g>
        <Stream c={cc} a={lipOf(w.k)} b={[base[0], base[1] + JAR_H + 0.03, base[2]]} color={oil} f={f} k={ramp(f, f0 + 6, f0 + 12)} />
        <Sleeve c={cc} at={handleOf(w.k)} from={[1120, 700]} look={look} />
      </g>
    ),
  };
};
// a jar emptied into the used-oil tin (the funnel)
const tinShot = (from: number, jar: 'a' | 'd', c: [Cam, Cam], oil: string, look: Look, f0: number, empty: number, extra?: Partial<W>, L?: Shot['L']): Shot => {
  const base = jar === 'a' ? JA : JD;
  return {
    from, cam: c, L,
    w: (f) => {
      const k = ramp(f, f0 - 10, f0 + 6);
      const p = pourJar(base, OVER_FUNNEL, 1.75 * k);
      const s: JarState = {color: oil, fill: 0.75 - 0.65 * ramp(f, f0 + 4, empty), rot: p.rot, pos: scaleP(p, k), lid: false};
      return {...extra, [jar]: s} as Partial<W>;
    },
    fx: (f, cc, _k, w) => {
      const s = jar === 'a' ? w.a : w.d;
      return (
        <g>
          <Stream c={cc} a={mouthOf(base, s)} b={[FUNNEL_TOP[0], FUNNEL_TOP[1] - 0.04, FUNNEL_TOP[2]]} color={oil} f={f} k={ramp(f, f0 + 2, f0 + 8) * (1 - ramp(f, empty, empty + 4))} />
          <Sleeve c={cc} at={carry([base[0] + 0.1, base[1] + 0.06, base[2] + 0.06], base, s.pos, s.rot)} from={[1120, 1180]} look={look} w={0.09} />
        </g>
      );
    },
  };
};

const SHOTS: Shot[] = [
  // ---- 1 hook: golden vs dark, side by side; Aaji sets hers aside, Dev keeps a fist on his
  {from: 0, cam: [HOOK_A, HOOK_A2], front: true, chars: () => hookChars(),
    w: (f) => ({a: {color: OIL.fresh, fill: 0.85, pos: [-0.05 * ramp(f, START.N01 + 4, START.N01 + 24), 0, 0]}})},
  strainShot(ph('N01', 'strains') - 4, 'a', [C.strainA, orbit([-0.22, 1.36, -1.0], 1.85, -12, 10)], OIL.fresh, AAJI, ph('N01', 'strains'), 0.8),
  // uses it once or twice: her tally stops at two (Dev's is already at five)
  {from: ph('N01', 'uses') - 2, cam: [C.jars, orbit([-0.3, 1.27, -1.0], 1.5, -4, 6)],
    fx: (f, c) => (
      <g>
        <Tally c={c} at={[JA[0], JA[1] + JAR_H + 0.16, JA[2]]} n={f >= ph('N01', 'twice') ? 2 : f >= ph('N01', 'once') ? 1 : 0} color="#7fe0a8" />
        <Tally c={c} at={[JD[0], JD[1] + JAR_H + 0.16, JD[2]]} n={5} />
      </g>
    )},
  tinShot(ph('N01', 'then lets') - 2, 'a', [C.tin, orbit([-0.92, 1.42, -1.08], 1.55, 12, 6)], OIL.fresh, AAJI, ph('N01', 'then lets') + 4, END('N02') - 6),
  // ---- 2 the rival: Dev pours his kadai back into his jar, the fifth time
  {...strainShot(START.N03 - 4, 'd', [C.strainD, orbit([0.0, 1.36, -1.0], 1.85, -12, 10)], OIL.r5, DEV, START.N03 + 2, 0.85),
    fx: (f, cc, _k, w) => (
      <g>
        <Stream c={cc} a={lipOf(w.k)} b={[JD[0], JD[1] + JAR_H + 0.03, JD[2]]} color={OIL.r5} f={f} k={ramp(f, START.N03 + 8, START.N03 + 14)} />
        <Sleeve c={cc} at={handleOf(w.k)} from={[1120, 700]} look={DEV} />
        <Tally c={cc} at={[JD[0] - 0.2, JD[1] + JAR_H + 0.12, JD[2]]} n={f >= ph('N03', 'fifth') ? 5 : 4} />
      </g>
    )},
  // "Oil is oil. Why waste?"
  {from: START.N04 - 3, cam: [C.twoIso, cam([1.5, 3.0, 6.3], [0.02, 1.0, -0.5], 40)],
    chars: (f) => [
      {look: AAJI, id: 'ra', at: [-0.55, 0, 0.8], keys: k1('rest', 'neutral'), lookAt: [1, 0], seed: 1},
      {look: DEV, id: 'rd', at: [0.85, 0, 0.5], keys: [{at: 0, pose: 'rest', e: 'happy'}, {at: ph('N04', 'Why') - 4, pose: 'shrug', e: 'curious'}], talk: talk(f, 'N04'), g: [{at: ph('N04', 'Why'), dur: 20, kind: 'tilt'}], seed: 5},
    ]},
  // his pakoras still come out golden
  {from: START.N05 - 3, cam: [C.plate, orbit([PLATE[0], TOP + 0.04, PLATE[2]], 0.75, 4, 52)],
    fx: (f, c) => (
      <g>
        <Sparkles c={c} f={f} pts={[[PLATE[0] - 0.09, TOP + 0.1, PLATE[2] + 0.05], [PLATE[0] + 0.1, TOP + 0.08, PLATE[2]]]} s={0.7} />
      </g>
    )},
  // ---- 3 the scoff: neighbours laugh in at the window; Aaji at the counter, unbothered
  {from: START.N06 - 4, cam: [C.window, orbit([-0.6, 1.3, 0.3], 3.25, 55, 4)],
    outside: () => [
      {look: NEIGHBOUR_A, id: 'na', at: [-1.95, 0.25, -0.02], keys: k1('rest', 'happy'), g: [{at: START.N06, dur: 50, kind: 'bounce'}], seed: 2},
      {look: NEIGHBOUR_B, id: 'nb', at: [-1.95, 0.2, 0.3], keys: k1('shrug', 'happy'), g: [{at: START.N06 + 6, dur: 50, kind: 'bounce'}], seed: 3},
    ],
    chars: () => [{look: AAJI, id: 'sa', at: [-0.6, 0, 0.14], keys: k1('rest', 'neutral'), lookAt: [0.3, 0], seed: 1}]},
  // she keeps letting it go
  tinShot(START.N07 - 4, 'a', [orbit([-0.92, 1.42, -1.08], 1.7, 22, 8), orbit([-0.92, 1.42, -1.08], 1.6, 18, 8)], OIL.r1, AAJI, START.N07 + 2, END('N07') + 6),
  // ---- 4 the reveal: every fry breaks some of the oil down
  {from: START.N08 - 4, cam: [C.stove, orbit([KAD[0], KAD[1] + 0.06, KAD[2]], 0.95, 6, 36)],
    w: () => ({k: {color: OIL.r1, pakoras: true, ladle: false}}),
    fx: (f, c) => (
      <g>
        <Bubbles c={c} f={f} n={22} />
        <Wisps c={c} f={f} color="#ffffff" k={0.6} />
        <Specks c={c} base={[KAD[0], OIL_Y - 0.06, KAD[2] - 0.07]} n={interpolate(f, [ph('N08', 'breaks'), ph('N08', 'aldehydes') + 10], [0, 16], clamp)} f={f} fill={0.15} r={0.15} seed={3} />
      </g>
    )},
  // the spine: Dev's jar, round by round (each round's oil poured back in from the kadai above)
  {from: START.N09 - 6, cam: [C.jarD, cam([0.0, 1.22, -0.25], [-0.11, 1.12, -1.0], 40)],
    w: (f) => {
      const c1 = mixOil(OIL.fresh, OIL.r1, ramp(f, START.N09 - 6, START.N09 + 10));
      const c3 = mixOil(c1, OIL.r3, ramp(f, START.N10 - 14, START.N10 + 6));
      const c5 = mixOil(c3, OIL.r5, ramp(f, START.N11 - 14, START.N11 + 6));
      return {d: {color: c5, fill: 0.85, lid: false}};
    },
    fx: (f, c) => {
      const n = f < START.N10 - 14 ? interpolate(f, [START.N09, START.N09 + 14], [0, 6], clamp) : f < START.N11 - 14 ? interpolate(f, [START.N10 - 14, START.N10 + 10], [6, 20], clamp) : interpolate(f, [START.N11 - 14, START.N11 + 10], [20, 46], clamp);
      const pour = (s: number) => {
        const k = ramp(f, s - 18, s - 12) * (1 - ramp(f, s - 2, s + 4));
        return k > 0 ? <Stream c={c} a={[JD[0] + 0.03, JD[1] + JAR_H + 0.55, JD[2]]} b={[JD[0], JD[1] + JAR_H, JD[2]]} color={f < START.N10 ? OIL.r1 : f < START.N11 ? OIL.r3 : OIL.r5} f={f} k={k} /> : null;
      };
      const chip = f < START.N10 - 6 ? {t: '1st FRY', col: OIL.r1, s: START.N09} : f < START.N11 - 6 ? {t: '3rd FRY', col: OIL.r3, s: START.N10} : {t: '5th FRY', col: OIL.r5, s: START.N11};
      return (
        <g>
          {pour(START.N10)}
          {pour(START.N11)}
          <Specks c={c} base={JD} n={n} f={f} seed={1} />
          <FryChip x={500} y={430} text={chip.t} k={ramp(f, chip.s - 6, chip.s + 2)} color={chip.col} />
        </g>
      );
    }},
  // same jar, more of them build up, and they soak into the food
  {from: START.N12 - 4, cam: [orbit([0.08, 1.1, -1.0], 1.4, -8, 16), orbit([0.08, 1.08, -1.0], 1.28, -6, 18)],
    w: () => ({d: {color: OIL.r5, fill: 0.85, lid: false}, plateOff: SOAK_OFF}),
    fx: (f, c) => {
      const pl: V3 = [PLATE[0] + SOAK_OFF[0], TOP + 0.05, PLATE[2] + SOAK_OFF[2]];
      const n = Math.round(interpolate(f, [ph('N12', 'soak') + 8, END('N12') + 10], [0, 14], clamp));
      return (
        <g>
          <Specks c={c} base={JD} n={46} f={f} seed={1} />
          <SpeckFlow c={c} from={[JD[0] + 0.02, JD[1] + JAR_H + 0.02, JD[2]]} to={pl} f={f} f0={ph('N12', 'soak') - 10} />
          {Array.from({length: n}).map((_, i) => {
            const a = rnd(i + 60) * Math.PI * 2, r = Math.sqrt(rnd(i + 61)) * 0.09;
            const p = project([pl[0] + Math.cos(a) * r, pl[1] + 0.02 + 0.03 * rnd(i + 62), pl[2] + Math.sin(a) * r * 0.8], c);
            return <circle key={i} cx={p.x} cy={p.y} r={pxPerM(pl, c) * 0.007} fill="#ff4a2b" stroke={INK} strokeWidth={3} />;
          })}
        </g>
      );
    }},
  // ---- 5 the numbers: card 1 pinned to Dev's jar (both jars in frame for the contrast)
  {from: START.N13 - 4, cam: [C.jars, orbit([-0.27, 1.14, -1.0], 1.65, 0, 6)],
    w: () => ({d: {color: OIL.r5, fill: 0.85}}),
    fx: (f, c) => (
      <g>
        <Specks c={c} base={JD} n={46} f={f} seed={1} speed={f >= START.N14 ? 2.2 : 1} />
        <Specks c={c} base={JA} n={3} f={f} seed={4} />
        <Card c={c} at={[JD[0], JD[1] + 0.45, JD[2]]} from={START.N13 + 2} f={f} lines={['ALDEHYDES RISE', 'WITH EVERY REUSE']} small="10–25 ppm per class in fast-food chips" source="Source: Scientific Reports, 2019" y={300} />
      </g>
    )},
  // card 2: FSSAI, pinned to Aaji's jar
  {from: START.N15 - 4, cam: [orbit([-0.4, 1.14, -1.0], 1.6, -4, 6), orbit([-0.42, 1.15, -1.0], 1.5, -4, 6)],
    fx: (f, c) => (
      <g>
        <Card c={c} at={[JA[0], JA[1] + 0.45, JA[2]]} from={START.N15 + 2} f={f} lines={['REUSE MAX 3 TIMES —', 'IDEALLY ONCE']} source="Source: FSSAI, India's food regulator" y={330} accent="#7fe0a8" />
      </g>
    )},
  // one reuse won't poison you; the habit adds up (Dev's tally climbs, and his specks with it)
  {from: START.N16 - 4, cam: [C.jars, orbit([-0.27, 1.27, -1.0], 1.5, 0, 6)],
    fx: (f, c) => (
      <g>
        <Tally c={c} at={[JA[0], JA[1] + JAR_H + 0.16, JA[2]]} n={1} color="#7fe0a8" />
        <Tally c={c} at={[JD[0], JD[1] + JAR_H + 0.16, JD[2]]} n={Math.min(5, 1 + Math.floor(interpolate(f, [ph('N16', 'habit') - 6, END('N16')], [0, 4.99], clamp)))} />
        <Specks c={c} base={JD} n={interpolate(f, [ph('N16', 'habit') - 6, END('N16')], [6, 46], clamp)} f={f} seed={1} />
      </g>
    )},
  // ---- 6 the fix: small batches · strain it · count the reuses
  {from: START.N17 - 4, cam: [C.stove, orbit([KAD[0], KAD[1] + 0.06, KAD[2]], 1.0, 4, 36)],
    w: (f) => ({k: {color: OIL.fresh, ladle: false, pos: [0, -0.045 * ramp(f, START.N17, START.N17 + 8), 0]}}),
    fx: (f, c) => <Bubbles c={c} f={f} n={10} at={[KAD[0], OIL_Y - 0.045, KAD[2]]} />},
  strainShot(ph('N17', 'Strain') - 2, 'a', [C.strainA, C.strainA], OIL.fresh, AAJI, ph('N17', 'Strain') - 2, 0.55),
  {from: ph('N17', 'Count') - 2, cam: [orbit([-0.43, 1.3, -1.0], 1.35, 0, 8), orbit([-0.43, 1.3, -1.0], 1.25, 0, 8)],
    fx: (f, c) => <Tally c={c} at={[JA[0], JA[1] + JAR_H + 0.15, JA[2]]} n={1 + Math.floor(interpolate(f, [ph('N17', 'Count'), END('N17')], [0, 2.99], clamp))} color="#7fe0a8" />},
  // dark, foaming, or smoking? let it go
  {from: START.N18 - 4, cam: [orbit([KAD[0], KAD[1] + 0.1, KAD[2]], 1.15, 6, 32), orbit([KAD[0], KAD[1] + 0.1, KAD[2]], 1.05, 4, 32)],
    w: () => ({k: {color: OIL.r5, ladle: false}}),
    fx: (f, c) => (
      <g>
        <Foam c={c} f={f} k={ramp(f, ph('N18', 'foaming') - 4, ph('N18', 'foaming') + 4)} />
        <Wisps c={c} f={f} color="#9aa8c4" k={ramp(f, ph('N18', 'smoking') - 4, ph('N18', 'smoking') + 4)} n={6} />
        <Bubbles c={c} f={f} n={14} color="#d9c9a0" />
      </g>
    )},
  tinShot(ph('N18', 'Let it') - 2, 'a', [C.tin, C.tin], OIL.r3, AAJI, ph('N18', 'Let it') + 2, END('N18') + 8),
  // ---- closer: that evening, Dev quietly pours his jar out
  tinShot(START.N19 - 4, 'd', [orbit([-0.92, 1.42, -1.08], 1.8, 22, 6), orbit([-0.92, 1.42, -1.08], 1.65, 18, 6)], OIL.r5, DEV, ph('N19', 'pours'), END('N19') + 6, {sky: '#f0a87a', foliage: '#4a6a3a'},
    (f) => mixL(DAYK, EVENING, ramp(f, START.N19 - 4, START.N19 + 20))),
  // Aaji doesn't say a word (Dev's empty jar on the counter); stubborn, and right; a nod on "Again"
  {from: START.N20 - 4, cam: [cam([-0.1, 1.6, 7.0], [-0.1, 1.02, -0.6], 40), cam([-0.15, 1.55, 6.2], [-0.15, 1.02, -0.6], 40)], L: EVENING,
    w: () => ({d: {color: OIL.r5, fill: 0.03, lid: false}, sky: '#f0a87a', foliage: '#4a6a3a'}),
    chars: () => [
      {look: AAJI, id: 'za', at: [-0.98, 0, -0.25], keys: k1('rest', 'neutral'), seed: 1},
      {look: DEV, id: 'zd', at: [0.42, 0, -0.25], keys: k1('rest', 'guilty'), lookAt: [-1, 0.3], seed: 5},
    ]},
  {from: ph('N20', 'Stubborn') - 3, cam: [orbit([-0.5, 1.05, 0.0], 3.3, 4, 4), orbit([-0.5, 1.05, 0.0], 3.0, 4, 4)], L: EVENING,
    w: () => ({d: {color: OIL.r5, fill: 0.03, lid: false}, sky: '#f0a87a', foliage: '#4a6a3a'}),
    chars: () => [{look: AAJI, id: 'zb', at: [-0.78, 0, 0.0], keys: [{at: 0, pose: 'rest', e: 'neutral'}, {at: ph('N20', 'right') - 2, e: 'happy'}], g: [{at: ph('N20', 'Again') - 4, dur: 22, kind: 'nod'}], seed: 1}]},
];

const MUSIC: string | null = null; // 'The Trapezist' (YouTube Audio Library) at 0.12 once its file is in public/music/

// hook variant B: the two jars filling the frame, only hands (plum sleeve setting the golden jar aside, teal fists on the dark one)
const HOOK_B_SHOT: Shot = {
  from: 0, cam: [HOOK_B, orbit([-0.27, 1.16, -1.0], 1.75, 0, 9, 40)],
  w: (f) => ({a: {color: OIL.fresh, fill: 0.85, pos: [-0.05 * ramp(f, START.N01 + 4, START.N01 + 24), 0, 0]}}),
  fx: (f, c, _k, w) => (
    <g>
      <Sleeve c={c} at={carry([JA[0] - 0.13, JA[1] + 0.2, JA[2] + 0.02], JA, w.a.pos)} from={[-60, 1250]} look={AAJI} w={0.1} />
      <Sleeve c={c} at={[JD[0] + 0.13, JD[1] + 0.24, JD[2] + 0.02]} from={[1140, 1000]} look={DEV} w={0.1} />
      <Sleeve c={c} at={[JD[0] + 0.12, JD[1] + 0.1, JD[2] + 0.05]} from={[1140, 1330]} look={DEV} w={0.1} />
    </g>
  ),
};

const Frame: React.FC<{hook: 'A' | 'B'}> = ({hook}) => {
  const f = useCurrentFrame();
  const shots = hook === 'B' ? [HOOK_B_SHOT, ...SHOTS.slice(1)] : SHOTS;
  const si = shots.reduce((acc, s, i) => (f >= s.from ? i : acc), 0);
  const shot = shots[si];
  const end = shots[si + 1]?.from ?? P05_DURATION;
  const k = Math.min(1, (f - shot.from) / Math.max(1, end - shot.from));
  const c = lerpCam(shot.cam[0], shot.cam[1], ease(k));
  const part = shot.w?.(f, k) ?? {};
  const w: W = {...W0, ...part, a: {...W0.a, ...(part.a ?? {})}, d: {...W0.d, ...(part.d ?? {})}, k: {...W0.k, ...(part.k ?? {})}};
  const L = typeof shot.L === 'function' ? shot.L(f, k) : shot.L ?? DAYK;
  const byDepth = (a: Char, b: Char) => {
    const d = (p: V3) => Math.hypot(p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]);
    return d(b.at) - d(a.at);
  };
  const chars = (shot.chars?.(f) ?? []).slice().sort(byDepth);
  const outside = (shot.outside?.(f) ?? []).slice().sort(byDepth);
  const chunks = IDS.flatMap((id) => chunkLine(TEXT[id], START[id], LINES[id].frames));
  const cap = chunks.find((ch) => f >= ch.from && f < ch.to + 3);
  const xf = worldXf(w);
  return (
    <AbsoluteFill style={{background: L.bg}}>
      <Layer3D c={c} L={L} layer="back" front={[]}>
        <GlbModel file="kitchen-test/kitchen.glb" xf={xf} />
      </Layer3D>
      {outside.length > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs>
            <clipPath id="panes">{paneClip(c).map((pts, i) => <polygon key={i} points={pts} />)}</clipPath>
          </defs>
          <g clipPath="url(#panes)">{outside.map((ch) => <CharFig key={ch.id} ch={ch} c={c} />)}</g>
        </svg>
      )}
      {chars.length > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {chars.map((ch) => <CharFig key={ch.id} ch={ch} c={c} />)}
        </svg>
      )}
      {shot.front && (
        <Layer3D c={c} L={L} layer="front" front={[]}>
          <GlbModel file="kitchen-test/kitchen.glb" xf={xf} hide={FRONT_HIDE} />
        </Layer3D>
      )}
      {shot.fx && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{shot.fx(f, c, k, w)}</svg>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 62% at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.22) 100%)'}} />
      {cap && <WordCaption text={cap.text} />}
      {f < START.N03 && <TitleHint text="Why throw away good oil?" opacity={f < HOLD ? 1 : interpolate(f, [START.N03 - 10, START.N03], [1, 0], clamp)} />}
    </AbsoluteFill>
  );
};

export const P05ReusedOil: React.FC<{hook?: 'A' | 'B'}> = ({hook = 'A'}) => {
  const f = useCurrentFrame();
  // --props='{"audioOnly":true}' skips the 3D picture so the sound track renders in seconds (chunked 3D renders)
  const audioOnly = Boolean((getInputProps() as {audioOnly?: boolean}).audioOnly);
  return (
    <AbsoluteFill>
      {audioOnly ? null : f < HOLD ? <Freeze frame={0}><Frame hook={hook} /></Freeze> : <Frame hook={hook} />}
      {MUSIC && <Audio src={staticFile(MUSIC)} volume={0.12} />}
      {IDS.map((id) => (
        <Sequence key={id} from={START[id]} layout="none"><Audio src={staticFile(`vo/${DEV_LINES.includes(id) ? 'p05-dev' : 'p05'}/${id}.wav`)} /></Sequence>
      ))}
      {SHOTS.slice(1).map((s, i) => (
        <Sequence key={'c' + i} from={s.from} layout="none"><Audio src={staticFile('sfx/click.wav')} volume={0.2} /></Sequence>
      ))}
      <Sequence from={ph('N01', 'strains') + 10} durationInFrames={50} layout="none"><Audio src={staticFile('sfx/buzz.wav')} volume={0.12} /></Sequence>
      <Sequence from={START.N05} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.35} /></Sequence>
      <Sequence from={START.N06} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
      <Sequence from={START.N08} durationInFrames={END('N08') - START.N08} layout="none"><Audio src={staticFile('sfx/buzz.wav')} loop volume={0.16} /></Sequence>
      {(['N09', 'N10', 'N11'] as N[]).map((id) => (
        <Sequence key={id} from={START[id] - 4} layout="none"><Audio src={staticFile('sfx/thud.wav')} volume={0.45} /></Sequence>
      ))}
      <Sequence from={START.N13 + 2} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={START.N15 + 2} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
