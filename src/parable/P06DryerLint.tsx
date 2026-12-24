import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AAJI, DEV} from '../cast';
import {INK, Look} from '../kit/Person';
import {Gesture, Key} from '../kinetic/RigActor';
import {Cam, Layer3D, Lights, V3, ease, lerpC, lerpCam, project, pxHeight} from '../three/kit';
import {CH, D, DOOR, DOOR_R, DRUM, DRUM_R, Laundry, PIPE, WINDOW} from '../three/Laundry';
import {CharFig, orbit, rnd} from './P05ReusedOil';
import type {Char} from './P05ReusedOil';
import {Fluff, LintSheet, P2, Screen, mix2} from './Lint';
import {TitleHint} from './ParableKit';
import {WordCaption, chunkLine} from './Caption';
import lines from '../../public/vo/p06/lines.json';
import devLines from '../../public/vo/p06-dev/lines.json';
import aajiLines from '../../public/vo/p06-aaji/lines.json';

// P06 "She Peels Her Dryer After Every Load": parable #6, dryer lint (episodes/p06-dryer-lint/SCRIPT.md).
// World: Aaji's laundry corner (src/three/Laundry.tsx). The lint sheet, screen, heat and airflow are drawn in 2D and
// pinned to 3D points; the cast is the 2D rig, with arms solved (reach) so hands stay on the props.
// Frames 0–29 hold a MID-ACTION frame (the thumbnail); the peel and Dev's first line start right after it.

const IDS = Array.from({length: 19}, (_, i) => `N${String(i + 1).padStart(2, '0')}`);
type Line = {seconds: number; frames: number; mouth: number[]};
const LINES = {...(lines as Record<string, Line>), ...(devLines as Record<string, Line>), ...(aajiLines as Record<string, Line>)};
const VO_DIR = (id: string) => (id in devLines ? 'p06-dev' : id in aajiLines ? 'p06-aaji' : 'p06');
export const TEXT: Record<string, string> = {
  N01: "It's just dust.",
  N02: 'Then why does it come off like a blanket?',
  N03: 'Aaji peels her dryer screen after every single load.',
  N04: "Dev thinks she's fussing.",
  N05: 'So he runs it again. And again. He never touches the screen.',
  N06: 'One load.',
  N07: 'Five loads.',
  N08: 'Ten loads.',
  N09: "The lint gets thicker. The air can't get out. So the heat stays in.",
  N10: 'Lint is just fluff from your clothes. And it burns easily.',
  N11: 'Failure to clean is the leading factor in home dryer fires. Thirty-one percent.',
  N12: "In the U.S., that's about forty-nine hundred dryer fires a year. And they peak in winter.",
  N13: 'Most loads never catch fire. The risk is the build-up.',
  N14: 'So peel it after every load. Five seconds.',
  N15: 'And once a year, clean out the vent pipe.',
  N16: 'Drying takes longer than usual? Clean it sooner.',
  N17: 'Next load, Dev peels it himself.',
  N18: 'Stubborn, and right. Again.',
  N19: "Five seconds. That's the whole fire drill.",
};
const HOLD = 30;
const GAP: Record<string, number> = {N01: HOLD + 1, N02: 7, N03: 20, N04: 10, N05: 10, N06: 22, N07: 32, N08: 32, N09: 30, N10: 18, N11: 14, N12: 26, N13: 26, N14: 14, N15: 20, N16: 18, N17: 16, N18: 14, N19: 16};
const START: Record<string, number> = {};
let t0 = 0;
IDS.forEach((id) => {
  t0 += GAP[id];
  START[id] = t0;
  t0 += LINES[id].frames;
});
export const P06_DURATION = t0 + 34;
const END = (id: string) => START[id] + LINES[id].frames;
const ph = (id: string, phrase: string) => {
  const i = TEXT[id].indexOf(phrase);
  if (i < 0) throw new Error(`phrase not found: ${phrase}`);
  return Math.round(START[id] + (i / TEXT[id].length) * LINES[id].frames);
};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: ease});
const talk = (f: number, id: string) => (f >= START[id] && f < END(id) ? LINES[id].mouth[f - START[id]] ?? 0 : 0);
const P = (p: V3, c: Cam): P2 => {
  const q = project(p, c);
  return [q.x, q.y];
};
const add = (a: P2, x: number, y: number): P2 => [a[0] + x, a[1] + y];

// ---------------------------------------------------------------- light
const DAY: Lights = {sky: '#fff3e0', ground: '#b9936c', hemi: 1.2, sun: '#ffe6bd', sunI: 1.7, sunPos: [-2.6, 5.5, 5], fog: '#efd9ad', fogNear: 80, fogFar: 160, bg: '#efd9ad', shadowSize: 3};
const DUSK: Lights = {sky: '#b9c6ee', ground: '#6f6a86', hemi: 1.0, sun: '#ffc98a', sunI: 1.2, sunPos: [2.6, 5, 4.5], fog: '#8c94b8', fogNear: 80, fogFar: 160, bg: '#8c94b8', shadowSize: 3};
const EVE: Lights = {sky: '#ffe0bd', ground: '#a06b4c', hemi: 1.1, sun: '#ffc07a', sunI: 1.6, sunPos: [-3.4, 4.2, 4.5], fog: '#ecc490', fogNear: 80, fogFar: 160, bg: '#ecc490', shadowSize: 3};

// ---------------------------------------------------------------- cast: arms solved so a hand lands on a screen point
const UPPER = 88, FORE = 92; // 78 to the wrist + 14 to the middle of the fist
export const rigAt = (at: V3, c: Cam) => {
  const p = project(at, c);
  return {x: p.x, y: p.y, s: pxHeight(at, 1.9, c) / 720};
};
export const reach = (look: Look, at: V3, c: Cam, side: -1 | 1, to: P2, bend: -1 | 1 = 1): NonNullable<Key['arms']>['L'] => {
  const r = rigAt(at, c);
  const dx = side * ((to[0] - r.x) / r.s) - 76 * (look.bodyW ?? 1), dy = (to[1] - r.y) / r.s + 318;
  const d = Math.min(UPPER + FORE - 1, Math.max(24, Math.hypot(dx, dy)));
  const base = Math.atan2(dx, dy);
  const a = Math.acos(Math.min(1, Math.max(-1, (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d))));
  const up = base + bend * a;
  const ex = Math.sin(up) * UPPER, ey = Math.cos(up) * UPPER;
  const fo = Math.atan2(Math.sin(base) * d - ex, Math.cos(base) * d - ey);
  return {upper: (up * 180) / Math.PI, fore: (fo * 180) / Math.PI, hand: 'fist'};
};
export const Grip: React.FC<{at: P2; u: number; look: Look; rot?: number}> = ({at, u, look, rot = 0}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${u})`} stroke={INK} strokeLinecap="round">
    <ellipse cx={0} cy={0} rx={25} ry={21} fill={look.skin} strokeWidth={6} />
    {[-8, 1, 10].map((x) => <path key={x} d={`M ${x} 5 L ${x - 1} 17`} fill="none" stroke={look.skinShade} strokeWidth={4} />)}
  </g>
);

const UP = 0.46; // they stand on the step behind the machines; feet never show
const LEFT: V3 = [-0.42, UP, -0.98];
const RIGHT: V3 = [0.42, UP, -0.98];
const MID: V3 = [0, UP, -0.98];

// ---------------------------------------------------------------- the peel
// screen pulled up out of its slot; corners in 3D
const scr = (c: Cam, w = 0.56, h = 0.4, z = -0.42, x = 0, down = 0): [P2, P2, P2, P2] => {
  const y0 = D.h + 0.015 - down, y1 = y0 + h;
  return [P([x - w / 2, y1, z], c), P([x + w / 2, y1, z], c), P([x + w / 2, y0, z], c), P([x - w / 2, y0, z], c)];
};
const onQ = (q: P2[], x: number, y: number) => mix2(mix2(q[0], q[1], x), mix2(q[3], q[2], x), y);
// free top corner of the sheet for a peel amount p (0 = all stuck, 1 = off): it folds over from the right to the upper left
const freeTop = (q: P2[], p: number): P2 => {
  const w = q[1][0] - q[0][0];
  const fold = onQ(q, 1 - p, 0);
  const len = w * p * 1.12;
  const a = (Math.PI / 180) * (20 + 125 * Math.min(1, p / 0.5) + 10 * Math.max(0, p - 0.5)); // swings right → up → left
  return [fold[0] + Math.cos(a) * len, fold[1] - Math.sin(a) * len * 0.4 + w * 0.1 * Math.max(0, p - 0.4)];
};
const Peel: React.FC<{q: [P2, P2, P2, P2]; p: number; u: number; id: string; thick?: number; f: number; under?: React.ReactNode}> = ({under, q, p, u, id, thick = 25, f}) => {
  const h = q[3][1] - q[0][1];
  const top = freeTop(q, p);
  const F1 = onQ(q, 1 - p, 0.03), F2 = onQ(q, 1 - p, 0.97);
  const flut = Math.sin(f / 5) * 5 * u;
  const lift = Math.min(1, Math.max(0, (0.95 - p) / 0.3)); // while it is still stuck, the loose corner lifts and shows the lint underneath
  const bot: P2 = [top[0] + (0.1 - 0.2 * lift) * h + flut, top[1] + h * (0.98 - 0.24 * lift)];
  const right = top[0] > F1[0];
  return (
    <g>
      <Screen q={q} u={u} />
      {p < 0.97 && <LintSheet id={id + 's'} u={u} thick={thick * 0.55} seed={3} q={[onQ(q, 0.01, 0.03), F1, F2, onQ(q, 0.01, 0.97)]} />}
      {under}
      {p > 0.03 && <LintSheet id={id + 'f'} u={u} thick={thick} seed={8} sag={right ? [0, 0, 0, 0] : [-0.12 * h, 0, -0.06 * h, 0]} q={right ? [F1, top, bot, F2] : [top, F1, F2, bot]} />}
    </g>
  );
};
// a sheet hanging from two hands
const hang = (a: P2, b: P2, h: number, f: number, u: number): [P2, P2, P2, P2] => {
  const sw = Math.sin(f / 8) * 9 * u;
  return [add(a, -14 * u, -10 * u), add(b, 14 * u, -10 * u), add(b, 4 * u + sw, h), add(a, -4 * u + sw * 1.2, h)];
};

// ---------------------------------------------------------------- inside the machine
const cz = -0.43;
const PATH: V3[] = [[DRUM[0] - 0.12, 0.5, cz], [-0.26, 0.64, cz], [-0.27, 0.77, cz], [-0.12, 0.79, cz], [CH.screen, 0.79, cz], [0.24, 0.79, cz], [PIPE.x, 0.86, cz], [PIPE.x, 1.1, cz], [PIPE.x, 1.42, cz]];
const SCREEN_T = 4 / (PATH.length - 1);
const along = (t: number): V3 => {
  const x = Math.min(0.9999, Math.max(0, t)) * (PATH.length - 1), i = Math.floor(x), k = x - i;
  return [0, 1, 2].map((d) => PATH[i][d] + (PATH[i + 1][d] - PATH[i][d]) * k) as V3;
};
// tee, towel, sock, shirt, trousers
const GARMENT = [
  'M -16 -32 Q 0 -20 16 -32 L 44 -16 L 32 6 L 22 0 L 24 34 Q 0 42 -24 34 L -22 0 L -32 6 L -44 -16 Z',
  'M -36 -22 Q -10 -34 34 -26 Q 28 0 38 24 Q 6 34 -32 28 Q -26 4 -36 -22 Z M -34 -8 Q 0 -16 32 -10 M -30 14 Q 0 8 33 14',
  'M -14 -38 L 14 -38 L 13 4 Q 40 12 36 28 Q 30 38 2 32 Q -18 28 -15 4 Z M -14 -24 L 14 -24',
  'M -14 -32 L 0 -22 L 14 -32 L 42 -12 L 30 10 L 20 2 L 20 36 L -20 36 L -20 2 L -30 10 L -42 -12 Z M 0 -22 L 0 34',
  'M -24 -36 L 24 -36 L 30 38 L 8 38 L 0 -8 L -8 38 L -30 38 Z',
];
const CLOTHES = ['#c94f4f', '#f3eee1', '#3f8f86', '#e8a93a', '#8a6aa8'];
const Tumble: React.FC<{c: Cam; at: V3; r: number; f: number; id: string; speed?: number; dim?: number}> = ({c, at, r, f, id, speed = 1, dim = 0}) => {
  const o = P(at, c), R = pxHeight(at, r, c);
  return (
    <g>
      <clipPath id={id}><circle cx={o[0]} cy={o[1]} r={R} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {CLOTHES.map((col, i) => {
          const a = (f * speed) / 11 + (i * Math.PI * 2) / 5, rr = R * (0.5 + 0.1 * Math.sin(f / 13 + i * 2));
          const x = o[0] + Math.cos(a) * rr, y = o[1] + Math.sin(a) * rr + R * 0.12;
          return (
            <path key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + i * 50}) scale(${R / 100})`} fill={col} stroke={INK} strokeWidth={4.5} strokeLinejoin="round"
              d={GARMENT[i]} />
          );
        })}
        {dim > 0 && <circle cx={o[0]} cy={o[1]} r={R} fill={INK} opacity={dim} />}
        <path d={`M ${o[0] - R * 0.62} ${o[1] - R * 0.3} Q ${o[0] - R * 0.45} ${o[1] - R * 0.68} ${o[0] - R * 0.05} ${o[1] - R * 0.76}`} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={R * 0.07} strokeLinecap="round" />
      </g>
    </g>
  );
};
// lint = metres of build-up on the screen; block 0–1; heat 0–1
const Inside: React.FC<{c: Cam; f: number; lint: number; block: number; heat: number; flow?: number; fluff?: number}> = ({c, f, lint, block, heat, flow = 1, fluff = 0}) => {
  const m = pxHeight([0, 0.8, cz], 1, c);
  const A = P([-0.318, CH.y1 - 0.005, cz], c), B = P([CH.screen, CH.y0 + 0.002, cz], c);
  const o = P(DRUM, c), R = pxHeight(DRUM, DRUM_R - 0.012, c);
  const hot = lerpC('#dff3ff', '#ff7a2b', heat);
  const l0: P2[] = [P([CH.screen - lint, CH.y1 - 0.004, cz], c), P([CH.screen, CH.y1 - 0.004, cz], c), P([CH.screen, CH.y0 + 0.004, cz], c), P([CH.screen - lint, CH.y0 + 0.004, cz], c)];
  return (
    <g>
      <Tumble c={c} at={DRUM} r={DRUM_R - 0.012} f={f} id="drum" />
      <circle cx={o[0]} cy={o[1]} r={R} fill="#ff6a1f" opacity={heat * 0.42} />
      <rect x={A[0]} y={A[1]} width={B[0] - A[0]} height={B[1] - A[1]} fill={lerpC('#8fb8cf', '#ff6a1f', heat)} opacity={0.28 + heat * 0.42} />
      {/* air: chevrons that pass the screen while it is clean, and pile up in front of it when it is not */}
      {Array.from({length: 16}).map((_, i) => {
        const raw = ((f * (0.011 - 0.006 * block)) + i / 16) % 1;
        const stopped = rnd(i + 3) < block;
        const lim = SCREEN_T - (lint + 0.03) * 0.75;
        if (stopped && raw > lim) return null;
        const p = P(along(raw), c), q = P(along(raw + 0.012), c);
        const a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
        const fade = Math.min(1, raw / 0.06, (1 - raw) / 0.08) * (stopped ? Math.min(1, (lim - raw) / 0.05) : 1) * flow;
        const off = (rnd(i + 20) - 0.5) * 0.09 * m;
        return <path key={i} transform={`translate(${p[0]} ${p[1]}) rotate(${a}) translate(0 ${off})`} d={`M -16 -18 L 8 0 L -16 18`} fill="none" stroke={raw < SCREEN_T ? hot : '#dff3ff'} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={fade} />;
      })}
      {/* fluff leaving the clothes for the screen */}
      {fluff > 0 && Array.from({length: 22}).map((_, i) => {
        const raw = ((f * 0.0085) + i / 22) % 1;
        const p = P(along(raw * (SCREEN_T - lint * 0.7)), c);
        const j: P2 = [Math.sin(f / 9 + i * 2) * 14 + (rnd(i) - 0.5) * 120, Math.cos(f / 11 + i) * 12 + (rnd(i + 50) - 0.5) * 90 * (1 - raw)];
        return <circle key={i} cx={p[0] + j[0] * (raw > 0.5 ? 0.4 : 1)} cy={p[1] + j[1]} r={7 + 6 * rnd(i + 9)} fill={i % 5 ? '#d5d3db' : CLOTHES[i % 5]} stroke={INK} strokeWidth={3} opacity={fluff * Math.min(1, raw / 0.08)} />;
      })}
      {lint > 0.003 && <LintSheet id="inlint" u={0.9} thick={0} seed={5} q={l0 as [P2, P2, P2, P2]} />}
      {/* trapped heat: shimmer lines that never get past the screen */}
      {heat > 0.02 && Array.from({length: 13}).map((_, i) => {
        const inDrum = i < 8;
        const x = inDrum ? o[0] + ((i - 3.5) / 4) * R * 0.78 : A[0] + 40 + ((i - 8) / 5) * (l0[0][0] - A[0] - 40);
        const span = inDrum ? Math.sqrt(Math.max(0, R * R - (x - o[0]) ** 2)) * 0.72 : (B[1] - A[1]) * 0.34;
        const yc = inDrum ? o[1] : (A[1] + B[1]) / 2;
        const rise = ((f * 1.6 + i * 23) % 40) - 20;
        const pts = Array.from({length: 13}).map((__, j) => {
          const y = yc + span - (j / 12) * span * 2 + rise * 0.4;
          return `${j ? 'L' : 'M'} ${x + Math.sin(j * 1.15 + f / 4.5 + i) * 11} ${y}`;
        });
        return <path key={i} d={pts.join(' ')} fill="none" stroke={i % 2 ? '#ffd166' : '#ff9a3c'} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={Math.max(0, Math.min(1, heat * 1.6 - i * 0.04)) * 0.9} />;
      })}
    </g>
  );
};
const LoadChip: React.FC<{n: number; k: number}> = ({n, k}) => (
  <g transform={`translate(500 372) scale(${0.7 + 0.3 * k})`} opacity={k}>
    <rect x={-190} y={-62} width={380} height={124} rx={62} fill="rgba(16,18,42,0.95)" stroke={INK} strokeWidth={6} />
    <text x={0} y={24} textAnchor="middle" fontFamily="InterBlack" fontSize={66} fill="#ffd166">{`LOAD ${n}`}</text>
  </g>
);

// ---------------------------------------------------------------- fact card (exact owner wording, sentence case)
type Bit = string | {hi: string};
export const FactCard: React.FC<{c: Cam; at: V3; f: number; from: number; rows: Bit[][]; source: string; y: number; size?: number}> = ({c, at, f, from, rows, source, y, size = 68}) => {
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  const pop = 0.6 + 0.4 * (1 - (1 - k) ** 3) + 0.05 * Math.sin(Math.min(1, (f - from) / 12) * Math.PI);
  const b = P(at, c), lh = size * 1.18, h = 62 + rows.length * lh + 66;
  return (
    <g opacity={k}>
      <line x1={b[0]} y1={b[1]} x2={500} y2={y + h - 20} stroke="#ffffff" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
      <circle cx={b[0]} cy={b[1]} r={13} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <g transform={`translate(500 ${y + h / 2}) scale(${pop}) translate(-500 ${-(y + h / 2)})`}>
        <rect x={70} y={y} width={860} height={h} rx={40} fill="rgba(16,18,42,0.96)" stroke={INK} strokeWidth={7} />
        {rows.map((r, i) => (
          <text key={i} x={500} y={y + 40 + lh * (i + 0.78)} textAnchor="middle" fontFamily="InterBlack" fontSize={size} letterSpacing={-1} fill="#ffffff" xmlSpace="preserve">
            {r.map((b2, j) => (typeof b2 === 'string' ? <tspan key={j}>{b2}</tspan> : <tspan key={j} fill="#ffd166">{b2.hi}</tspan>))}
          </text>
        ))}
        <text x={500} y={y + h - 34} textAnchor="middle" fontFamily="InterSB" fontSize={32} fill="#a9b4cf">{source}</text>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- shots
type Shot = {
  from: number;
  cam: [Cam, Cam];
  L?: Lights;
  cut?: boolean;
  shake?: (f: number) => number;
  ghost?: boolean;
  sky?: string;
  chars?: (f: number, c: Cam) => Char[];
  fx?: (f: number, c: Cam) => React.ReactNode;
};
const HOOK = orbit([0.07, 1.45, -0.5], 3.0, 0, 5, 52);
const HOOK2 = orbit([0.06, 1.46, -0.5], 2.88, 0, 5, 52);
const IN = orbit([-0.0, 0.5, cz], 2.12, 0, 3, 40);
const IN2 = orbit([-0.0, 0.53, cz], 1.98, 0, 3, 40);
const INCH = orbit([-0.02, 0.62, cz], 1.55, 0, 4, 40);
const TOPV = orbit([-0.13, 1.12, -0.42], 2.0, -8, 14, 40);
const U = (c: Cam) => rigAt(MID, c).s;

// one person at the left peels, the other watches from the right
const peelCast = (f: number, c: Cam, p: number, who: Look, other: Look, o: {e?: Key['e']; oe?: Key['e']; oKeys?: Key[]; talkL?: number; talkR?: number; g?: Gesture[]; og?: Gesture[]}): Char[] => {
  const q = scr(c);
  return [
    {look: who, id: 'pl', at: LEFT, keys: [{at: 0, pose: 'rest', e: o.e ?? 'neutral', arms: {L: reach(who, LEFT, c, -1, onQ(q, 0, 0.62), 1), R: reach(who, LEFT, c, 1, freeTop(q, p), 1)}}], talk: o.talkL, seed: 1, g: o.g, lookAt: o.talkL ? [0.7, 0] : [0.5, 0.55]},
    {look: other, id: 'pr', at: RIGHT, keys: o.oKeys ?? [{at: 0, pose: 'rest', e: o.oe ?? 'neutral'}], talk: o.talkR, seed: 5, g: o.og, lookAt: [-0.6, 0.35]},
  ];
};
const peelFx = (f: number, c: Cam, p: number, who: Look, id: string) => {
  const q = scr(c), u = U(c);
  return (
    <g>
      <Peel q={q} p={p} u={u * 0.9} id={id} f={f} under={<Grip at={onQ(q, 0, 0.62)} u={u} look={who} rot={90} />} />
      <Grip at={freeTop(q, p)} u={u} look={who} rot={-20} />
    </g>
  );
};
const HOOK_P = (f: number) => 0.56 + 0.24 * ramp(f, HOLD - 1, START.N02 + 10);

// someone holds a sheet up by two corners
export const holdPts = (c: Cam, at: V3, w: number, y: number): [P2, P2] => [P([at[0] - w / 2, y, -0.5], c), P([at[0] + w / 2, y, -0.5], c)];
export const holdChar = (look: Look, id: string, at: V3, c: Cam, h: [P2, P2], e: Key['e'], tk = 0, g?: Gesture[], lookAt?: [number, number]): Char => ({
  look, id, at, keys: [{at: 0, pose: 'rest', e, arms: {L: reach(look, at, c, -1, h[0], 1), R: reach(look, at, c, 1, h[1], 1)}}], talk: tk, g, seed: 1, lookAt,
});
const HOLD_CAM: [Cam, Cam] = [orbit([0.06, 1.49, -0.5], 2.8, 3, 4, 50), orbit([0.05, 1.5, -0.5], 2.7, 1, 4, 50)];

// close-up peel with a sleeve
const insertPeel = (from: number, a: number, b: number, look: Look, id: string, pips = false): Shot => ({
  from, cam: [TOPV, orbit([-0.13, 1.12, -0.42], 1.86, -5, 14, 40)],
  fx: (f, c) => {
    const p = 0.04 + 0.96 * ramp(f, a, b);
    const away = ramp(f, b + 2, b + 20);
    const q = scr(c, 0.5, 0.36, -0.44, 0, 0.3 * ramp(f, b + 22, b + 36));
    const u = pxHeight([0, 1, -0.44], 1, c) / 720 * 1.35;
    const t0p = freeTop(q, p);
    const t: P2 = [t0p[0] - 40 * away, t0p[1] - 70 * away];
    const h = q[3][1] - q[0][1], w = q[1][0] - q[0][0];
    return (
      <g>
        {p < 0.99 ? <Peel q={q} p={p} u={u} id={id} f={f} /> : (
          <g>
            <clipPath id={id + 'slot'}><rect x={0} y={0} width={1080} height={P([0, D.h + 0.012, -0.44], c)[1]} /></clipPath>
            <g clipPath={`url(#${id}slot)`}><Screen q={q} u={u} /></g>
            <LintSheet id={id + 'o'} u={u} seed={8} thick={17} q={[t, [t[0] + w * 0.98, t[1] + 40], [t[0] + w * 0.96, t[1] + 40 + h * 0.9], [t[0] + 26, t[1] + h]]} />
          </g>
        )}
        <Fluff at={onQ(q, 1 - p, 0.5)} f={f} f0={a + 4} u={u} n={14} />
        <Arm to={t} from={[-120, t[1] + 260]} look={look} w={118} />
        {pips && Array.from({length: 5}).map((_, i) => {
          const on = ramp(f, a + (i * (b + 26 - a)) / 5, a + (i * (b + 26 - a)) / 5 + 6);
          return <circle key={i} cx={260 + i * 120} cy={392} r={34 + 8 * Math.sin(on * Math.PI)} fill={on > 0.5 ? '#ffd166' : 'rgba(16,18,42,0.55)'} stroke={INK} strokeWidth={7} />;
        })}
      </g>
    );
  },
});
// sleeve + hand in screen space
export const Arm: React.FC<{to: P2; from: P2; look: Look; w: number}> = ({to, from, look, w}) => {
  const L = Math.hypot(to[0] - from[0], to[1] - from[1]), ux = (to[0] - from[0]) / L, uy = (to[1] - from[1]) / L;
  const cx = to[0] - ux * w * 0.55, cy = to[1] - uy * w * 0.55;
  return (
    <g strokeLinecap="round">
      <line x1={from[0]} y1={from[1]} x2={cx} y2={cy} stroke={INK} strokeWidth={w + 14} />
      <line x1={from[0]} y1={from[1]} x2={cx} y2={cy} stroke={look.topColor} strokeWidth={w} />
      <line x1={cx - ux * 14} y1={cy - uy * 14} x2={cx} y2={cy} stroke={INK} strokeWidth={w + 10} />
      <line x1={cx - ux * 14} y1={cy - uy * 14} x2={cx} y2={cy} stroke={look.topShade} strokeWidth={w - 4} />
      <Grip at={to} u={w / 50} look={look} rot={(Math.atan2(uy, ux) * 180) / Math.PI - 90} />
    </g>
  );
};

const doorTumble = (f: number, c: Cam, speed = 1) => <Tumble c={c} at={[DOOR[0], DOOR[1], D.z1 + 0.055]} r={DOOR_R * 0.94} f={f} id="door" speed={speed} dim={0.18} />;
const lintAt = (f: number) => 0.012 + 0.05 * ramp(f, START.N07 - 14, START.N07 + 8) + 0.1 * ramp(f, START.N08 - 14, START.N08 + 8);
const blockAt = (f: number) => 0.45 * ramp(f, START.N07 - 14, START.N07 + 8) + 0.55 * ramp(f, START.N08 - 14, START.N08 + 14);
const heatAt = (f: number) => 0.1 * ramp(f, START.N07, START.N07 + 20) + 0.2 * ramp(f, START.N08, START.N08 + 20) + 0.7 * ramp(f, ph('N09', 'So the heat') - 24, END('N09'));

const SHRUG: Key['arms'] = {L: {upper: 32, fore: 112, hand: 'palm'}, R: {upper: 32, fore: 112, hand: 'palm'}};
const STACK_N = (f: number) => 1 + Math.floor(5 * ramp(f, ph('N13', 'The risk') - 4, END('N13') + 4));
const RUNS = [ph('N05', 'again'), ph('N05', 'And again'), ph('N05', 'He never')];
const jolt = (f: number) => RUNS.reduce((a, r) => a + (f >= r && f < r + 14 ? Math.sin((f - r) * 2.1) * 0.012 * (1 - (f - r) / 14) : 0), 0) + 0.0022 * Math.sin(f * 1.9);

const SHOTS: Shot[] = [
  // 1. hook: mid-peel, Dev mid-shrug; the peel finishes under the first line
  {
    from: 0, cam: [HOOK, HOOK2],
    chars: (f, c) => peelCast(f, c, HOOK_P(f), AAJI, DEV, {e: 'neutral', talkR: talk(f, 'N01'), talkL: talk(f, 'N02'), oKeys: [{at: 0, pose: 'shrug', e: 'sideEye', arms: {L: {upper: 18, fore: 162, hand: 'palm'}, R: {upper: 26, fore: 118, hand: 'palm'}}}, {at: HOLD + 1, pose: 'shrug', e: 'sideEye', arms: {L: {upper: 18, fore: 162, hand: 'palm'}, R: {upper: 26, fore: 118, hand: 'palm'}}}, {at: HOLD + 9, pose: 'shrug', e: 'sideEye', arms: {L: {upper: 24, fore: 170, hand: 'palm'}, R: {upper: 40, fore: 134, hand: 'palm'}}}, {at: START.N02 + 10, pose: 'rest', e: 'curious'}]}),
    fx: (f, c) => (
      <g>
        {peelFx(f, c, HOOK_P(f), AAJI, 'h')}
        <Fluff at={onQ(scr(c), 1 - HOOK_P(f), 0.4)} f={f} f0={HOLD} u={U(c)} n={16} />
      </g>
    ),
  },
  // Aaji shakes the whole sheet out like a blanket
  {
    from: ph('N02', 'come off'), cam: HOLD_CAM,
    chars: (f, c) => [
      holdChar(AAJI, 'a', LEFT, c, holdPts(c, [LEFT[0] + 0.12, 0, 0], 0.5, 1.36 + 0.03 * Math.abs(Math.sin(f / 5))), 'curious', talk(f, 'N02'), undefined, [0.7, 0]),
      {look: DEV, id: 'd', at: RIGHT, keys: k(f, 'rest', 'shocked'), seed: 5, lookAt: [-0.7, 0.5]},
    ],
    fx: (f, c) => {
      const h = holdPts(c, [LEFT[0] + 0.12, 0, 0], 0.5, 1.36 + 0.03 * Math.abs(Math.sin(f / 5))), u = U(c);
      return <g><LintSheet id="bl" u={u} thick={18} seed={8} sag={[16 * u, 0, 10 * u, 0]} q={hang(h[0], h[1], 205 * u, f, u)} /><Grip at={h[0]} u={u} look={AAJI} /><Grip at={h[1]} u={u} look={AAJI} /><Fluff at={add(h[1], -60 * u, 195 * u)} f={f} f0={ph('N02', 'come off') + 4} u={u} n={12} seed={4} /></g>;
    },
  },
  // 2. every load
  insertPeel(START.N03 - 8, START.N03 - 2, START.N03 + 44, AAJI, 'i1'),
  // Dev waves it off
  {
    from: START.N04 - 5, cam: [orbit([0.12, 1.44, -0.5], 2.75, -5, 4, 48), orbit([0.12, 1.45, -0.5], 2.6, -3, 4, 48)],
    chars: (f) => [{look: DEV, id: 'd', at: [0.08, UP, -0.98], keys: [{at: 0, pose: 'rest', e: 'sideEye'}, {at: START.N04 + 4, pose: 'shrug', e: 'sideEye', arms: SHRUG}], g: [{kind: 'shake', at: START.N04 + 12, dur: 26}], seed: 5}],
  },
  // Dev runs it again and again
  {
    from: START.N05 - 5, cam: [orbit([0.04, 0.98, -0.5], 3.2, 9, 6, 50), orbit([0.04, 0.96, -0.5], 3.0, 5, 6, 50)], shake: jolt,
    chars: (f, c) => {
      const hit = RUNS.reduce((a, r) => Math.max(a, f >= r - 7 && f < r + 6 ? Math.sin(((f - r + 7) / 13) * Math.PI) : 0), 0);
      const to = P([0.2, D.h + 0.03 + 0.24 * (hit > 0 ? 1 - hit : 0.25), -0.5], c);
      return [{look: DEV, id: 'd', at: [0.0, UP - 0.04, -0.98], keys: [{at: 0, pose: 'rest', e: 'happy', arms: {L: {upper: 14, fore: 8, hand: 'open'}, R: {...reach(DEV, [0, UP - 0.04, -0.98], c, 1, to, 1), hand: 'open'}}}], g: [{kind: 'bounce', at: RUNS[1], dur: 14}], seed: 5}];
    },
    fx: (f, c) => doorTumble(f, c, 1.2),
  },
  // cutaway: the blanket thickens load by load (visual spine)
  {
    from: START.N06 - 16, cam: [IN, IN2], cut: true, shake: (f) => 0.002 * Math.sin(f * 1.9),
    fx: (f, c) => {
      const n = f < START.N07 - 8 ? 1 : f < START.N08 - 8 ? 5 : 10;
      const at = n === 1 ? START.N06 - 12 : n === 5 ? START.N07 - 8 : START.N08 - 8;
      return <g><Inside c={c} f={f} lint={lintAt(f)} block={blockAt(f)} heat={heatAt(f)} /><LoadChip n={n} k={Math.min(1, (f - at) / 7)} /></g>;
    },
  },
  {
    from: START.N09 - 5, cam: [INCH, orbit([-0.03, 0.58, cz], 1.72, 0, 3, 40)], cut: true, shake: (f) => 0.0025 * Math.sin(f * 1.9),
    fx: (f, c) => <Inside c={c} f={f} lint={lintAt(f) + 0.02 * ramp(f, START.N09, START.N09 + 30)} block={blockAt(f)} heat={heatAt(f)} />,
  },
  {
    from: START.N10 - 6, cam: [orbit([-0.06, 0.5, cz], 1.75, 6, 4, 40), orbit([-0.0, 0.6, cz], 1.5, 2, 4, 40)], cut: true, shake: (f) => 0.002 * Math.sin(f * 1.9),
    fx: (f, c) => <Inside c={c} f={f} lint={0.182} block={1} heat={0.35 + 0.35 * ramp(f, ph('N10', 'And it'), END('N10'))} flow={0} fluff={1} />,
  },
  // 3. card 1, pinned to the lint
  {
    from: START.N11 - 6, cam: [orbit([0.0, 0.93, cz], 2.0, 0, 3, 40), orbit([0.0, 0.93, cz], 1.9, 0, 3, 40)], cut: true, shake: (f) => 0.002 * Math.sin(f * 1.9),
    fx: (f, c) => (
      <g>
        <Inside c={c} f={f} lint={0.182} block={1} heat={0.8} />
        <FactCard c={c} at={[CH.screen - 0.09, 0.79, cz]} f={f} from={START.N11 + 2} y={330} source="Source: U.S. Fire Administration, 2018–2020" rows={[['Failure to clean'], ['is the leading factor'], ['in home clothes-dryer'], ['fires — ', {hi: '31%.'}]]} />
      </g>
    ),
  },
  // 4. card 2, winter
  {
    from: START.N12 - 8, cam: [orbit([-0.36, 1.42, -0.7], 3.1, 4, 3, 44), orbit([-0.42, 1.43, -0.7], 2.95, 0, 3, 44)], L: DUSK, sky: '#43548a',
    fx: (f, c) => {
      const a = P([WINDOW.x0, WINDOW.y1, WINDOW.z], c), b = P([WINDOW.x1, WINDOW.y0, WINDOW.z], c), w = b[0] - a[0], h = b[1] - a[1];
      return (
        <g>
          <clipPath id="win"><rect x={a[0]} y={a[1]} width={w} height={h} /></clipPath>
          <g clipPath="url(#win)">
            {Array.from({length: 46}).map((_, i) => <circle key={i} cx={a[0] + ((rnd(i) * w + Math.sin(f / 20 + i) * 14 + w) % w)} cy={a[1] + ((rnd(i + 60) * h + f * (1.3 + rnd(i + 7))) % h)} r={3.5 + 4.5 * rnd(i + 30)} fill="#ffffff" />)}
            <path d={`M ${a[0]} ${b[1]} L ${a[0]} ${b[1] - 34} Q ${a[0] + w * 0.3} ${b[1] - 58} ${a[0] + w * 0.6} ${b[1] - 32} T ${b[0]} ${b[1] - 38} L ${b[0]} ${b[1]} Z`} fill="#eef3ff" />
          </g>
          <line x1={a[0] + w / 2} x2={a[0] + w / 2} y1={a[1]} y2={b[1]} stroke={INK} strokeWidth={22} />
          <line x1={a[0] + w / 2} x2={a[0] + w / 2} y1={a[1]} y2={b[1]} stroke="#f7f1e3" strokeWidth={12} />
          {doorTumble(f, c)}
          <FactCard c={c} at={[0, D.h, D.z1]} f={f} from={START.N12 + 4} y={210} source="Source: CPSC, 2021–2023 average" rows={[[{hi: '~4,900'}, ' home dryer'], ['fires a year.'], [{hi: '~10'}, ' deaths,'], [{hi: '~120'}, ' injuries.']]} />
        </g>
      );
    },
  },
  // honest framing: it is the build-up
  {
    from: START.N13 - 8, cam: [HOOK, HOOK2],
    chars: (f) => [
      {look: AAJI, id: 'a', at: LEFT, keys: k(f, 'rest', 'neutral'), g: [{kind: 'nod', at: START.N13 + 10, dur: 26}], seed: 1, lookAt: [0.5, 0.5]},
      {look: DEV, id: 'd', at: RIGHT, keys: [{at: 0, pose: 'rest', e: 'neutral'}, {at: ph('N13', 'The risk') + 8, pose: 'rest', e: 'curious'}], seed: 5, lookAt: [-0.5, 0.6]},
    ],
    fx: (f, c) => {
      const u = U(c);
      return (
        <g>
          {Array.from({length: STACK_N(f)}).map((_, i) => {
            const y = D.h + 0.02 + i * 0.05, dx = (rnd(i + 4) - 0.5) * 0.05, w = 0.25;
            return <LintSheet key={i} id={'st' + i} u={u * 0.85} seed={i * 11 + 2} thick={24} q={[P([dx - w, y, -0.66], c), P([dx + w, y, -0.66], c), P([dx + w + 0.03, y, -0.4], c), P([dx - w - 0.03, y, -0.4], c)]} />;
          })}
        </g>
      );
    },
  },
  // 5. the fix: every load (five pips = five seconds)
  insertPeel(START.N14 - 6, START.N14 + 2, START.N14 + 46, AAJI, 'i2', true),
  // and the vent pipe, once a year
  {
    from: START.N15 - 8, cam: [orbit([0.0, 1.42, -0.7], 2.85, 4, 3, 46), orbit([0.02, 1.44, -0.7], 2.7, 1, 3, 46)], ghost: true,
    chars: (f, c) => [{look: AAJI, id: 'a', at: [-0.36, UP, -0.98], keys: [{at: 0, pose: 'rest', e: 'neutral', arms: {L: {upper: 14, fore: 10, hand: 'open'}, R: reach(AAJI, [-0.36, UP, -0.98], c, 1, handV(f, c), -1)}}], seed: 1, lookAt: [0.7, -0.2]}],
    fx: (f, c) => {
      const yb = brushY(f), m = pxHeight([PIPE.x, 1.3, PIPE.z], 1, c), r = PIPE.r * m;
      const top = P([PIPE.x, PIPE.y1 - 0.05, PIPE.z], c), bot = P([PIPE.x, D.h + 0.02, PIPE.z], c), b = P([PIPE.x, yb, PIPE.z], c);
      const hnd = handV(f, c), u = U(c);
      return (
        <g>
          <rect x={top[0] - r} y={top[1]} width={r * 2} height={bot[1] - top[1]} fill="#46525d" />
          {[-1, 1].map((sd) => {
            // lint lining the wall, above the brush only
            const n = Math.max(0, Math.round((b[1] - 40 - top[1]) / 24));
            if (n < 1) return null;
            const pts = Array.from({length: n + 1}).map((_, i) => `L ${top[0] + sd * r * (0.32 + 0.26 * rnd(i + (sd > 0 ? 40 : 0)))} ${top[1] + i * 24}`);
            return <path key={sd} d={`M ${top[0] + sd * r} ${top[1]} ${pts.join(' ')} L ${top[0] + sd * r} ${top[1] + n * 24} Z`} fill={sd > 0 ? '#aaa8b2' : '#cbc9d1'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
          })}
          <line x1={b[0]} y1={b[1]} x2={b[0]} y2={bot[1]} stroke={INK} strokeWidth={18} />
          <line x1={b[0]} y1={b[1]} x2={b[0]} y2={bot[1]} stroke="#a5673f" strokeWidth={9} />
          <path d={`M ${bot[0]} ${bot[1]} Q ${bot[0] - 10} ${bot[1] + 40} ${hnd[0]} ${hnd[1]}`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
          <path d={`M ${bot[0]} ${bot[1]} Q ${bot[0] - 10} ${bot[1] + 40} ${hnd[0]} ${hnd[1]}`} fill="none" stroke="#a5673f" strokeWidth={9} strokeLinecap="round" />
          {Array.from({length: 13}).map((_, i) => <line key={i} x1={b[0] - r * 0.95} x2={b[0] + r * 0.95} y1={b[1] - 34 + i * 6 + (i % 2) * 3} y2={b[1] - 40 + i * 6 + (i % 2) * 3} stroke={i % 2 ? '#3f8f86' : INK} strokeWidth={5} strokeLinecap="round" />)}
          <path d={`M ${top[0] - r} ${top[1]} L ${bot[0] - r} ${bot[1]} M ${top[0] + r} ${top[1]} L ${bot[0] + r} ${bot[1]}`} stroke={INK} strokeWidth={8} />
          {Array.from({length: 7}).map((_, i) => <rect key={'r' + i} x={top[0] - r - 9} y={P([PIPE.x, D.h + 0.07 + i * 0.13, PIPE.z], c)[1] - 7} width={r * 2 + 18} height={14} rx={6} fill="#c3cacd" stroke={INK} strokeWidth={5} />)}
          <path d={`M ${top[0] - r * 0.6} ${top[1] + 20} L ${bot[0] - r * 0.6} ${bot[1] - 30}`} stroke="#ffffff" strokeOpacity={0.6} strokeWidth={7} strokeLinecap="round" />
          <Fluff at={[b[0], b[1] - 40]} f={f} f0={START.N15 + 6} u={u * 0.7} n={18} />
          <Grip at={hnd} u={u} look={AAJI} />
        </g>
      );
    },
  },
  // slow drying = look sooner: Dev and a towel that is still damp
  {
    from: START.N16 - 7, cam: [orbit([0.03, 1.42, -0.5], 2.75, -4, 4, 48), orbit([0.03, 1.42, -0.5], 2.62, -2, 4, 48)],
    chars: (f, c) => [holdChar(DEV, 'd', MID, c, holdPts(c, MID, 0.56, 1.36), 'curious', 0, [{kind: 'tilt', at: START.N16 + 6, dur: 40}], [0, 0.7])],
    fx: (f, c) => {
      const h = holdPts(c, MID, 0.56, 1.36), u = U(c), q = hang(h[0], h[1], 190 * u, f, u);
      return (
        <g>
          <path d={`M ${q[0][0]} ${q[0][1]} Q ${(q[0][0] + q[1][0]) / 2} ${q[0][1] + 34 * u} ${q[1][0]} ${q[1][1]} L ${q[2][0]} ${q[2][1]} Q ${(q[2][0] + q[3][0]) / 2} ${q[2][1] + 14 * u} ${q[3][0]} ${q[3][1]} Z`} fill="#4f8fb0" stroke={INK} strokeWidth={6 * u} strokeLinejoin="round" />
          {[0.14, 0.86].map((y) => <path key={y} d={`M ${onQ(q, 0.02, y).join(' ')} Q ${onQ(q, 0.5, y + 0.14).join(' ')} ${onQ(q, 0.98, y).join(' ')}`} fill="none" stroke="#cfe4ee" strokeWidth={9 * u} />)}
          {[[0.3, 0.55, 40], [0.68, 0.42, 30], [0.55, 0.72, 24]].map(([x, y, r], i) => <ellipse key={i} cx={onQ(q, x, y)[0]} cy={onQ(q, x, y)[1]} rx={r * u} ry={r * 0.7 * u} fill="#33677f" opacity={0.7} />)}
          {Array.from({length: 7}).map((_, i) => {
            const t = ((f + i * 9) % 34) / 34, p = onQ(q, 0.1 + i * 0.13, 1.04);
            return <path key={i} transform={`translate(${p[0]} ${p[1] + 110 * u * t * t}) scale(${u * 0.95})`} d="M 0 -14 Q 11 4 0 10 Q -11 4 0 -14 Z" fill="#bfe6ff" stroke={INK} strokeWidth={3.5} opacity={t > 0.85 ? 0 : 1} />;
          })}
          <Grip at={h[0]} u={u} look={DEV} /><Grip at={h[1]} u={u} look={DEV} />
        </g>
      );
    },
  },
  // Dev peels, Aaji watches: the hook with the roles swapped
  {
    from: START.N17 - 7, cam: [HOOK, HOOK2], L: EVE,
    chars: (f, c) => peelCast(f, c, devP(f), DEV, AAJI, {e: 'neutral', oKeys: [{at: 0, pose: 'rest', e: 'neutral'}, {at: START.N18 - 4, pose: 'rest', e: 'happy'}], og: [{kind: 'nod', at: ph('N18', 'Again') - 2, dur: 22}]}),
    fx: (f, c) => <g>{peelFx(f, c, devP(f), DEV, 'dp')}<Fluff at={onQ(scr(c), 1 - devP(f), 0.4)} f={f} f0={START.N17 + 8} u={U(c)} n={14} seed={9} /></g>,
  },
  // 6. closer: the sheet held up like a blanket
  {
    from: START.N19 - 9, cam: [orbit([0.0, 1.42, -0.5], 2.75, 0, 4, 50), orbit([0.0, 1.42, -0.5], 2.55, 0, 4, 50)], L: EVE,
    chars: (f, c) => [holdChar(AAJI, 'a', MID, c, closerH(f, c), f > END('N19') + 2 ? 'happy' : 'neutral', talk(f, 'N19'), [{kind: 'nod', at: END('N19') + 2, dur: 20}], [0, 0])],
    fx: (f, c) => {
      const h = closerH(f, c), u = U(c);
      return <g><LintSheet id="cl" u={u} thick={20} seed={8} sag={[20 * u, 0, 12 * u, 0]} q={hang(h[0], h[1], 215 * u, f, u)} /><Grip at={h[0]} u={u} look={AAJI} /><Grip at={h[1]} u={u} look={AAJI} /><Fluff at={add(h[1], -90 * u, 205 * u)} f={f} f0={START.N19 - 2} u={u} n={12} seed={2} /></g>;
    },
  },
];
function k(_f: number, pose: Key['pose'], e: Key['e']): Key[] { return [{at: 0, pose, e}]; }
function devP(f: number) { return 0.06 + 0.74 * ramp(f, START.N17 + 2, END('N17') + 10); }
function closerH(f: number, c: Cam) { return holdPts(c, MID, 0.78, 1.2 + 0.17 * ramp(f, START.N19 - 9, START.N19 + 5) + 0.012 * Math.sin(f / 6)); }
function brushY(f: number) { return D.h + 0.08 + (PIPE.y1 - D.h - 0.12) * ramp(f, START.N15 + 2, END('N15') + 6) + 0.012 * Math.sin(f / 2); }
function handV(f: number, c: Cam): P2 { return P([PIPE.x - 0.26, D.h + 0.27 - 0.05 * Math.sin(f / 4), PIPE.z], c); }

// ---------------------------------------------------------------- frame
// 'The Trapezist' goes here (gain 0.12) once the file is in public/music/. Never the P01 Pizzicato bed (claimed).
const MUSIC: string | null = null;
const CHUNKS = IDS.flatMap((id) => chunkLine(TEXT[id], START[id], LINES[id].frames));

const Frame: React.FC = () => {
  const f = useCurrentFrame();
  const si = SHOTS.reduce((acc, s, i) => (f >= s.from ? i : acc), 0);
  const shot = SHOTS[si];
  const end = SHOTS[si + 1]?.from ?? P06_DURATION;
  const c = lerpCam(shot.cam[0], shot.cam[1], ease(Math.min(1, (f - (si ? shot.from : HOLD - 1)) / Math.max(1, end - shot.from)) < 0 ? 0 : Math.min(1, (f - (si ? shot.from : HOLD - 1)) / Math.max(1, end - shot.from))));
  const L = shot.L ?? DAY;
  const chars = shot.chars?.(f, c) ?? [];
  const split = chars.length > 0;
  const world = <Laundry cut={shot.cut} shake={shot.shake?.(f)} pipeGhost={shot.ghost} sky={shot.sky} />;
  const cap = CHUNKS.find((ch) => f >= ch.from && f < ch.to + 3);
  return (
    <AbsoluteFill style={{background: L.bg}}>
      <Layer3D c={c} L={L} layer="back" front={split ? ['machine'] : []}>{world}</Layer3D>
      {split && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{chars.map((ch) => <CharFig key={ch.id} ch={ch} c={c} />)}</svg>}
      {split && <Layer3D c={c} L={L} layer="front" front={['machine']}>{world}</Layer3D>}
      {shot.fx && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{shot.fx(f, c)}</svg>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 62% at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.22) 100%)'}} />
      {cap && <WordCaption text={cap.text} />}
      {f < START.N04 - 5 && <TitleHint text="Why peel dust after every load?" opacity={f < HOLD ? 1 : interpolate(f, [START.N04 - 15, START.N04 - 5], [1, 0], clamp)} />}
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{at: number; file: string; v: number; dur?: number; loop?: boolean}> = ({at, file, v, dur, loop}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}.wav`)} volume={v} loop={loop} /></Sequence>
);
export const P06DryerLint: React.FC = () => {
  const f = useCurrentFrame();
  // --props='{"audioOnly":true}' skips the 3D picture so the sound track renders fast (chunked 3D renders)
  const audioOnly = Boolean((getInputProps() as {audioOnly?: boolean}).audioOnly);
  return (
    <AbsoluteFill>
      {audioOnly ? null : f < HOLD ? <Freeze frame={0}><Frame /></Freeze> : <Frame />}
      {MUSIC && <Audio src={staticFile(MUSIC)} volume={0.12} />}
      {IDS.map((id) => <Sequence key={id} from={START[id]} layout="none"><Audio src={staticFile(`vo/${VO_DIR(id)}/${id}.wav`)} /></Sequence>)}
      {SHOTS.slice(1).map((s, i) => <Sfx key={i} at={s.from} file="click" v={0.2} />)}
      <Sfx at={HOLD} file="swish" v={0.5} />
      <Sfx at={ph('N02', 'come off')} file="whoosh" v={0.3} />
      <Sfx at={START.N03 + 4} file="swish" v={0.5} />
      {RUNS.map((r) => <Sfx key={r} at={r} file="clack" v={0.5} />)}
      <Sfx at={START.N05} file="buzz" v={0.1} dur={START.N11 - START.N05} loop />
      {['N06', 'N07', 'N08'].map((id) => <Sfx key={id} at={START[id] - 6} file="thud" v={0.45} />)}
      <Sfx at={START.N11 + 2} file="ding" v={0.55} />
      <Sfx at={START.N12 + 4} file="ding" v={0.55} />
      <Sfx at={START.N14 + 6} file="swish" v={0.5} />
      <Sfx at={START.N15 + 4} file="swish" v={0.35} />
      <Sfx at={START.N17 + 6} file="swish" v={0.5} />
      <Sfx at={START.N19 - 8} file="whoosh" v={0.35} />
    </AbsoluteFill>
  );
};
export const P06_START = START;
