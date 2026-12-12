import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AAJI, DEV, NEIGHBOUR_A, NEIGHBOUR_B} from '../cast';
import {INK, Look} from '../kit/Person';
import {RigFigure, Key, Gesture} from '../kinetic/RigActor';
import {Layer3D, Cam, cam, lerpCam, ease, project, pxHeight, Lights, V3, lerpC} from '../three/kit';
import {Street, World, ROOF, FLOOR, AAJI_X, DEV_X, ICE_A, ICE_D, ICE_Z} from '../three/Street';
import {TitleHint} from './ParableKit';
import {WordCaption, HintLine, chunkLine} from './Caption';
import lines from '../../public/vo/p04/lines.json';
import devLines from '../../public/vo/p04-dev/lines.json';

// P04 "The White Roof": parable #4, the first with 3D sets (episodes/p04-white-roof/SCRIPT.md).
// The street is three.js (src/three/Street.tsx); the cast stays the 2D rig, projected into the 3D shot and drawn
// between a BACK and an optional FRONT 3D layer. Numbers are pinned to the roofs by projecting 3D points.
// Frames 0–29 are a static thumbnail hold; the narration starts after it.

type N = 'N01' | 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08' | 'N09' | 'N10' | 'N11' | 'N12' | 'N13' | 'N14' | 'N15' | 'N16' | 'N17' | 'N18' | 'N19' | 'N20' | 'N21' | 'N22';
const IDS = Array.from({length: 22}, (_, i) => `N${String(i + 1).padStart(2, '0')}`) as N[];
type Line = {seconds: number; frames: number; mouth: number[]};
const LINES = {...(lines as Record<string, Line>), ...(devLines as Record<string, Line>)} as Record<N, Line>;
const DEV_LINES: N[] = ['N04', 'N20'];
export const TEXT: Record<N, string> = {
  N01: 'Every March, Aaji paints her roof white. A roof nobody on the street can even see.',
  N02: 'Same street. Same houses. Same blazing sun.',
  N03: 'And next door, Dev has just put a brand-new dark roof on his house.',
  N04: 'Aaji, nobody looks at roofs! Who are you painting it for?',
  N05: 'The whole street laughs.',
  N06: 'Aaji just keeps painting.',
  N07: 'Then the heatwave arrives.',
  N08: 'Both roofs get exactly the same sunshine.',
  N09: 'Put an ice cube on each, and watch.',
  N10: 'The dark roof soaks up most of the sunlight and turns it into heat.',
  N11: 'The white roof bounces most of it straight back to the sky.',
  N12: 'A dark roof in summer sun can pass sixty-six degrees.',
  N13: 'A white one can stay more than twenty-eight degrees cooler.',
  N14: "And that heat doesn't stay on the roof.",
  N15: 'It soaks down, through the ceiling, into the room below.',
  N16: 'Dev lies awake, melting under his fan.',
  N17: "Next door, Aaji's rooms stay a few degrees cooler.",
  N18: 'And she sleeps like a baby.',
  N19: "Next morning, there's a knock on her door.",
  N20: 'Aaji... any white paint left?',
  N21: 'By June, half the street has white roofs.',
  N22: "Aaji doesn't say a word. Stubborn, and right. Again.",
};
// captions spell the numbers the narrator says
const CAPTION: Partial<Record<N, string>> = {
  N12: 'A dark roof in summer sun can pass 66 degrees.',
  N13: 'A white one can stay more than 28 degrees cooler.',
};
export const HOLD = 30;
const BEAT_GAP: Partial<Record<N, number>> = {N01: HOLD + 4, N02: 8, N05: 6, N07: 10, N09: 6, N10: 34, N12: 8, N14: 10, N16: 8, N19: 12, N21: 10, N22: 8};
const START = {} as Record<N, number>;
let t0 = 0;
IDS.forEach((id) => {
  t0 += BEAT_GAP[id] ?? 4;
  START[id] = t0;
  t0 += LINES[id].frames;
});
export const P04_DURATION = t0 + 10;
const END = (id: N) => START[id] + LINES[id].frames;
const ph = (id: N, phrase: string) => {
  const i = TEXT[id].indexOf(phrase);
  if (i < 0) throw new Error(`phrase not found: ${phrase}`);
  return Math.round(START[id] + (i / TEXT[id].length) * LINES[id].frames);
};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: ease});
const talk = (f: number, id: N) => (f >= START[id] && f < END(id) ? LINES[id].mouth[f - START[id]] ?? 0 : 0);

// ---------------------------------------------------------------- light
const DAY: Lights = {sky: '#fff3dc', ground: '#b5835a', hemi: 1.6, sun: '#fff1d6', sunI: 3.0, sunPos: [-18, 30, 14], fog: '#f2dcc0', fogNear: 60, fogFar: 170, bg: '#9fd3f2'};
const HEAT: Lights = {sky: '#fff6d8', ground: '#c9925f', hemi: 1.9, sun: '#fff0b8', sunI: 4.0, sunPos: [-12, 34, 10], fog: '#f6e2a6', fogNear: 40, fogFar: 140, bg: '#f9eab4'};
const NIGHT: Lights = {sky: '#4a63b8', ground: '#22243a', hemi: 0.75, sun: '#9fb6ff', sunI: 0.7, sunPos: [-16, 28, 12], fog: '#18204a', fogNear: 40, fogFar: 140, bg: '#141c3f'};
const MORNING: Lights = {sky: '#ffe9cf', ground: '#b5835a', hemi: 1.4, sun: '#ffd49a', sunI: 2.6, sunPos: [-26, 14, 16], fog: '#f6d6b4', fogNear: 50, fogFar: 160, bg: '#ffd9a8'};
const DUSK: Lights = {sky: '#ffd2a0', ground: '#9a6a4a', hemi: 1.3, sun: '#ffb46a', sunI: 2.6, sunPos: [-28, 10, 14], fog: '#f2b98a', fogNear: 50, fogFar: 160, bg: '#f7b27c'};
const mixL = (a: Lights, b: Lights, k: number): Lights => ({
  ...b,
  sky: lerpC(a.sky, b.sky, k), ground: lerpC(a.ground, b.ground, k), hemi: a.hemi + (b.hemi - a.hemi) * k,
  sun: lerpC(a.sun, b.sun, k), sunI: a.sunI + (b.sunI - a.sunI) * k, fog: lerpC(a.fog, b.fog, k), bg: lerpC(a.bg, b.bg, k),
  fogNear: a.fogNear + (b.fogNear - a.fogNear) * k, fogFar: a.fogFar + (b.fogFar - a.fogFar) * k,
  sunPos: [a.sunPos[0] + (b.sunPos[0] - a.sunPos[0]) * k, a.sunPos[1] + (b.sunPos[1] - a.sunPos[1]) * k, a.sunPos[2] + (b.sunPos[2] - a.sunPos[2]) * k],
});

// ---------------------------------------------------------------- cast in 3D
type Char = {look: Look; id: string; at: V3; h?: number; keys: Key[]; g?: Gesture[]; talk?: number; seed?: number; lookAt?: [number, number]; rot?: number};
const k1 = (pose: Key['pose'], e: Key['e']): Key[] => [{at: 0, pose, e}];
const CharFig: React.FC<{ch: Char; c: Cam}> = ({ch, c}) => {
  const p = project(ch.at, c);
  if (!p.ok) return null;
  const s = pxHeight(ch.at, ch.h ?? 1.9, c) / 720;
  return (
    <g transform={`rotate(${ch.rot ?? 0} ${p.x} ${p.y})`}>
      <RigFigure look={ch.look} id={ch.id} x={p.x} y={p.y} s={s} keys={ch.keys} gestures={ch.g} talk={ch.talk ?? 0} seed={ch.seed ?? 0} lookAt={ch.lookAt} />
    </g>
  );
};
const AAJI_SPOT: V3 = [1.7, ROOF, 2.2];
const AAJI_SPOT2: V3 = [2.3, ROOF, 2.2]; // N04: closer to Dev
const DEV_SPOT: V3 = [DEV_X - 2.75, ROOF, 3.2];
const rollerAt = (f: number, base: V3 = AAJI_SPOT) => {
  const z = base[2] - 0.9 + 0.55 * Math.sin(f / 9);
  return {x: base[0] - 0.75, z, hand: [base[0] - 0.42, base[1] + 0.95, base[2] + 0.05] as V3};
};

// ---------------------------------------------------------------- 2D overlays pinned to 3D
const Pin: React.FC<{c: Cam; at: V3; lift: number; from: number; f: number; big: string; bigColor: string; label: string; source: string; dx?: number}> = ({c, at, lift, from, f, big, bigColor, label, source, dx = 0}) => {
  if (f < from) return null;
  const k = Math.min(1, (f - from) / 8);
  const pop = 0.6 + 0.4 * (1 - Math.pow(1 - k, 3)) + 0.06 * Math.sin(Math.min(1, (f - from) / 12) * Math.PI);
  const b = project(at, c);
  const t = project([at[0], at[1] + lift, at[2]], c);
  const x = Math.min(880 - 210, Math.max(70 + 210, t.x + dx));
  return (
    <g opacity={k}>
      <line x1={b.x} y1={b.y} x2={x} y2={t.y + 70} stroke="#ffffff" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
      <circle cx={b.x} cy={b.y} r={11} fill="#ffffff" stroke={INK} strokeWidth={5} />
      <g transform={`translate(${x} ${t.y}) scale(${pop})`}>
        <rect x={-210} y={-92} width={420} height={184} rx={34} fill="rgba(16,18,42,0.94)" stroke={INK} strokeWidth={6} />
        <text y={10} textAnchor="middle" fontFamily="InterBlack" fontSize={88} fill={bigColor} letterSpacing={-2}>{big}</text>
        <text y={50} textAnchor="middle" fontFamily="InterBlack" fontSize={30} fill="#ffffff">{label}</text>
        <text y={80} textAnchor="middle" fontFamily="InterSB" fontSize={20} fill="#8f9bb8">{source}</text>
      </g>
    </g>
  );
};
// heat shimmer: wavy lines rising off a roof
const Shimmer: React.FC<{c: Cam; x0: number; x1: number; f: number; k: number}> = ({c, x0, x1, f, k}) => {
  if (k <= 0) return null;
  return (
    <g opacity={k} stroke="#ffffff" strokeWidth={5} fill="none" strokeLinecap="round">
      {Array.from({length: 7}).map((_, i) => {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / 7;
        const z = -2.5 + (i % 3) * 2.2;
        const q = ((f / 36 + i * 0.37) % 1);
        const a = project([x, ROOF + 0.3 + q * 2.2, z], c);
        const b2 = project([x, ROOF + 1.2 + q * 2.2, z], c);
        const len = a.y - b2.y;
        if (len < 4) return null;
        const w = len * 0.12;
        const d = `M ${a.x} ${a.y} q ${w} ${-len / 4} 0 ${-len / 2} q ${-w} ${-len / 4} 0 ${-len / 2}`;
        return <path key={i} d={d} opacity={0.55 * Math.sin(Math.PI * q)} />;
      })}
    </g>
  );
};
const Drops: React.FC<{c: Cam; at: V3; h: number; f: number}> = ({c, at, h, f}) => {
  const p = project([at[0], at[1] + h * 0.86, at[2]], c);
  const s = pxHeight(at, h, c) / 720;
  return (
    <g>
      {[[-150, 0], [160, 30], [-120, 90]].map(([dx, dy], i) => {
        const q = ((f / 18 + i * 0.33) % 1);
        return <path key={i} d="M 0 -26 Q 16 0 0 12 Q -16 0 0 -26 Z" fill="#7fd0ff" stroke={INK} strokeWidth={4} transform={`translate(${p.x + dx * s} ${p.y + (dy + q * 60) * s}) scale(${s * 1.3})`} opacity={1 - q} />;
      })}
    </g>
  );
};
const Zzz: React.FC<{c: Cam; at: V3; f: number}> = ({c, at, f}) => {
  const p = project(at, c);
  return (
    <g fontFamily="InterBlack" fill="#ffffff" stroke={INK} strokeWidth={5} paintOrder="stroke">
      {[0, 1, 2].map((i) => {
        const q = ((f / 40 + i / 3) % 1);
        return <text key={i} x={p.x + q * 90} y={p.y - q * 140} fontSize={44 + q * 30} opacity={Math.sin(Math.PI * q)}>z</text>;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- shots
type Shot = {
  from: number;
  cam: [Cam, Cam];
  w?: (f: number, k: number) => Partial<World>;
  L?: Lights | ((f: number, k: number) => Lights);
  chars?: (f: number) => Char[];
  front?: string[];
  fx?: (f: number, c: Cam, k: number) => React.ReactNode;
  tint?: string;
  views?: {cam: [Cam, Cam]; top: boolean; label: string; fx?: (f: number, c: Cam) => React.ReactNode}[]; // split screen
};

const PAINT_TUB = {paintTub: true};
const heatK = (f: number) => ramp(f, START.N07, START.N07 + 30);

const SHOTS: Shot[] = [
  // ---- THUMBNAIL (static hold): Aaji painting a half-white roof, Dev on his dark roof side-eyeing her
  {from: 0, cam: [cam([3.35, 12.0, 10.4], [3.35, 7.2, 2.2], 50), cam([3.35, 12.0, 10.4], [3.35, 7.2, 2.2], 50)], L: DAY,
    w: (f) => ({paint: 0.45, roller: rollerAt(f), ...PAINT_TUB}),
    chars: () => [
      {look: AAJI, id: 'tha', at: AAJI_SPOT, keys: k1('rest', 'happy'), seed: 1},
      {look: DEV, id: 'thd', at: DEV_SPOT, keys: k1('shrug', 'sideEye'), seed: 5},
    ], front: ['aajiParapetFront', 'devParapetFront']},
  // ---- HOOK: Aaji paints
  {from: HOLD, cam: [cam([3.0, 9.4, 9.5], [1.4, 7.0, 1.5], 46), cam([2.7, 8.9, 8.2], [1.4, 7.1, 1.6], 44)], L: DAY,
    w: (f, k) => ({paint: 0.35 + 0.15 * k, roller: rollerAt(f), ...PAINT_TUB}),
    chars: () => [{look: AAJI, id: 'h1a', at: AAJI_SPOT, keys: k1('rest', 'happy'), g: [{at: HOLD + 30, dur: 22, kind: 'nod'}], seed: 1}],
    front: ['aajiParapetFront']},
  // from the street, the roof can't be seen
  {from: ph('N01', 'A roof nobody'), cam: [cam([1.5, 1.6, 15.5], [1.0, 6.6, 4.5], 52), cam([1.5, 1.6, 14.0], [1.0, 6.9, 4.5], 50)], L: DAY,
    w: () => ({paint: 0.5, ...PAINT_TUB})},
  // ---- STAKES: same street, same houses, same sun
  {from: START.N02, cam: [cam([3.75, 15.5, 37], [3.75, 4.6, 4.5], 46), cam([3.75, 14.5, 34], [3.75, 4.8, 4.5], 46)], L: DAY,
    w: () => ({paint: 0.52, ...PAINT_TUB})},
  {from: ph('N02', 'Same blazing'), cam: [cam([3.75, 12, 18], [-70, 34, -110], 40), cam([3.75, 12, 18], [-70, 32, -110], 30)], L: DAY,
    w: () => ({paint: 0.52, sun: 'low', ...PAINT_TUB})},
  // ---- RIVAL: Dev's new dark roof
  {from: START.N03, cam: [cam([7.6, 9.6, 10.5], [6.0, 7.3, 2.0], 46), cam([7.2, 9.3, 9.2], [5.8, 7.4, 2.4], 44)], L: DAY,
    w: () => ({paint: 0.55, ...PAINT_TUB}),
    chars: () => [{look: DEV, id: 'r1d', at: DEV_SPOT, keys: k1('rest', 'happy'), g: [{at: START.N03 + 40, dur: 26, kind: 'bounce'}], seed: 5}],
    front: ['devParapetFront'],
    fx: (f, c) => <Sparkles c={c} f={f} pts={[[DEV_X + 1.5, ROOF + 0.3, -1], [DEV_X - 0.5, ROOF + 0.2, 1.5], [DEV_X + 2.6, ROOF + 0.4, 2.8]]} />},
  // Dev: "Aaji, nobody looks at roofs!"
  {from: START.N04, cam: [cam([3.55, 9.6, 12.0], [3.55, 7.4, 2.4], 48), cam([3.55, 9.4, 11.2], [3.55, 7.45, 2.5], 48)], L: DAY,
    w: (f) => ({paint: 0.58, roller: rollerAt(f, AAJI_SPOT2), ...PAINT_TUB}),
    chars: (f) => [
      {look: AAJI, id: 'c1a', at: AAJI_SPOT2, keys: k1('rest', 'neutral'), seed: 1},
      {look: DEV, id: 'c1d', at: DEV_SPOT, keys: [{at: 0, pose: 'point', e: 'happy'}, {at: ph('N04', 'Who are'), pose: 'shrug', e: 'happy'}], talk: talk(f, 'N04'), g: [{at: ph('N04', 'Who are') + 4, dur: 22, kind: 'tilt'}], seed: 5},
    ], front: ['aajiParapetFront', 'devParapetFront']},
  // ---- the whole street laughs: Dev up close, neighbours on the roofs down the row
  {from: START.N05, cam: [cam([-1.0, 9.6, 8.5], [12, 8.6, 1.0], 50), cam([-0.6, 9.6, 8.3], [12, 8.7, 1.0], 48)], L: DAY,
    w: () => ({paint: 0.62, ...PAINT_TUB}),
    chars: () => [
      {look: NEIGHBOUR_B, id: 'l1m', at: [12.6, 3 * FLOOR + 0.08, 2.0], keys: k1('point', 'happy'), g: [{at: START.N05 + 3, dur: 30, kind: 'bounce'}], seed: 4},
      {look: NEIGHBOUR_A, id: 'l1n', at: [14.6, 3 * FLOOR + 0.08, 0.0], keys: k1('shrug', 'happy'), g: [{at: START.N05 + 6, dur: 30, kind: 'bounce'}], seed: 3},
      {look: DEV, id: 'l1d', at: DEV_SPOT, keys: k1('shrug', 'happy'), g: [{at: START.N05, dur: 30, kind: 'bounce'}], seed: 5},
    ], front: ['devParapetFront']},
  // ---- Aaji just keeps painting
  {from: START.N06, cam: [cam([1.9, 8.6, 6.8], [1.4, 7.3, 1.8], 44), cam([1.7, 8.4, 6.0], [1.4, 7.4, 1.8], 42)], L: DAY,
    w: (f, k) => ({paint: 0.8 + 0.15 * k, roller: rollerAt(f), ...PAINT_TUB}),
    chars: () => [{look: AAJI, id: 'p1a', at: AAJI_SPOT, keys: k1('rest', 'happy'), g: [{at: START.N06 + 8, dur: 22, kind: 'nod'}], seed: 1}],
    front: ['aajiParapetFront']},
  // ---- TURN: the heatwave
  {from: START.N07, cam: [cam([3.75, 18, 30], [3.75, 7, 0], 50), cam([3.75, 15, 24], [3.75, 7, 0], 48)],
    L: (f) => mixL(DAY, HEAT, heatK(f)), w: (f) => ({paint: 1, sun: 'high'}), tint: 'heat',
    fx: (f, c) => <><Shimmer c={c} x0={DEV_X - 3} x1={DEV_X + 3} f={f} k={heatK(f)} /><Shimmer c={c} x0={-3} x1={3} f={f + 13} k={heatK(f) * 0.35} /></>},
  // both roofs, same sunshine (rays land on both)
  {from: START.N08, cam: [cam([3.75, 17, 19], [3.75, 6.6, 0.5], 50), cam([3.75, 16, 17.5], [3.75, 6.6, 0.5], 50)], L: HEAT, tint: 'heat',
    w: (f) => ({paint: 1, sun: 'high', rays: {mode: 'both', p: ramp(f, START.N08, START.N08 + 36) * 0.5}})},
  // ---- DEMONSTRATION: ice on each roof, split screen (white on top, dark below)
  {from: START.N09, cam: [cam([3.75, 12, 12], [3.75, 6.5, 0], 50), cam([3.75, 12, 12], [3.75, 6.5, 0], 50)], L: HEAT, tint: 'heat',
    w: (f) => ({paint: 1, ice: ramp(f, START.N09 + 12, START.N10 + 10)}),
    views: [
      {top: true, label: 'WHITE ROOF', cam: [cam([ICE_A + 0.4, ROOF + 2.3, ICE_Z + 3.4], [ICE_A, ROOF + 0.15, ICE_Z], 40, 0.25), cam([ICE_A + 0.35, ROOF + 2.1, ICE_Z + 3.0], [ICE_A, ROOF + 0.15, ICE_Z], 40, 0.25)]},
      {top: false, label: 'DARK ROOF', cam: [cam([ICE_D - 0.4, ROOF + 2.3, ICE_Z + 3.4], [ICE_D, ROOF + 0.15, ICE_Z], 40, -0.25), cam([ICE_D - 0.35, ROOF + 2.1, ICE_Z + 3.0], [ICE_D, ROOF + 0.15, ICE_Z], 40, -0.25)],
        fx: (f, c) => <Shimmer c={c} x0={ICE_D - 0.5} x1={ICE_D + 0.5} f={f} k={0.7} />},
    ]},
  // ---- MECHANISM: dark absorbs (roof glows)
  {from: START.N10 + 4, cam: [cam([10.5, 14, 13], [DEV_X, 6.8, 0], 48), cam([10.0, 13, 12], [DEV_X, 6.8, 0], 46)], L: HEAT, tint: 'heat',
    w: (f) => ({paint: 1, sun: 'high', rays: {mode: 'absorb', p: ramp(f, START.N10 + 4, START.N10 + 40) * 0.5}, heat: ramp(f, ph('N10', 'turns it'), END('N10'))}),
    fx: (f, c) => <Shimmer c={c} x0={DEV_X - 3} x1={DEV_X + 3} f={f} k={ramp(f, ph('N10', 'turns it'), END('N10'))} />},
  // white reflects (rays bounce back up)
  {from: START.N11, cam: [cam([-3.0, 14, 13], [AAJI_X, 6.8, 0], 48), cam([-2.5, 13, 12], [AAJI_X, 6.8, 0], 46)], L: HEAT, tint: 'heat',
    w: (f) => ({paint: 1, sun: 'high', rays: {mode: 'reflect', p: ramp(f, START.N11, END('N11'))}})},
  // ---- NUMBERS pinned to the roofs
  {from: START.N12, cam: [cam([3.75, 16, 20], [3.75, 6.6, 0], 50), cam([3.75, 15, 18.5], [3.75, 6.6, 0], 50)], L: HEAT, tint: 'heat',
    w: () => ({paint: 1, sun: 'high', heat: 1}),
    fx: (f, c) => <>
      <Shimmer c={c} x0={DEV_X - 3} x1={DEV_X + 3} f={f} k={1} />
      <Pin c={c} f={f} from={ph('N12', 'sixty-six')} at={[DEV_X + 0.5, ROOF, 0.5]} lift={6.4} big="66 °C+" bigColor="#ff7a45" label="DARK ROOF, SUMMER SUN" source="Source: US Dept. of Energy" dx={60} />
      <Pin c={c} f={f} from={ph('N13', 'twenty-eight')} at={[AAJI_X - 0.5, ROOF, 0.5]} lift={2.2} big="28 °C+" bigColor="#9fe0ff" label="COOLER WHEN WHITE" source="Source: US Dept. of Energy" dx={-40} />
    </>},
  // ---- CROSS-SECTION: the heat goes down into the room
  {from: START.N14, cam: [cam([DEV_X, 13, 13], [DEV_X, 6.8, 0], 46), cam([DEV_X, 8.5, 14.5], [DEV_X, 5.4, 0], 48)], L: HEAT, tint: 'heat',
    w: (f) => ({paint: 1, sun: 'high', heat: 1, cut: f >= ph('N14', 'stay on') ? 1 : 0, heatDown: ramp(f, ph('N14', 'stay on'), END('N14'))}),
    fx: (f, c) => <Shimmer c={c} x0={DEV_X - 3} x1={DEV_X + 3} f={f} k={1 - ramp(f, ph('N14', 'stay on'), END('N14'))} />},
  {from: START.N15, cam: [cam([DEV_X, 6.2, 13.5], [DEV_X, 5.0, 0], 46), cam([DEV_X, 5.6, 12.5], [DEV_X, 4.8, 0], 46)], L: (f, k) => mixL(HEAT, NIGHT, ramp(f, ph('N15', 'into the room'), END('N15'))), tint: 'heatNight',
    w: (f) => ({paint: 1, heat: 1, cut: 1, heatDown: 1, night: f > ph('N15', 'into the room') + 10 ? 1 : 0, sun: 'high'})},
  // Dev melting under his fan
  {from: START.N16, cam: [cam([DEV_X - 0.6, 5.2, 8.4], [DEV_X - 0.9, 4.3, -1.2], 44), cam([DEV_X - 0.6, 5.0, 7.6], [DEV_X - 0.9, 4.3, -1.2], 42)], L: NIGHT, tint: 'night',
    w: () => ({paint: 1, cut: 1, heatDown: 1, night: 1, sun: 'none'}),
    chars: () => [{look: DEV, id: 'm1d', at: [DEV_X + 0.2, FLOOR + 0.66, -1.6], keys: k1('rest', 'tired'), rot: -86, seed: 5}],
    fx: (f, c) => <Drops c={c} at={[DEV_X - 1.7, FLOOR + 0.66, -1.6]} h={0.9} f={f} />},
  // Aaji's rooms: a few degrees cooler
  {from: START.N17, cam: [cam([AAJI_X - 0.3, 5.5, 9.0], [AAJI_X - 0.4, 4.6, -0.8], 46), cam([AAJI_X - 0.3, 5.3, 8.4], [AAJI_X - 0.4, 4.6, -0.8], 44)], L: NIGHT, tint: 'night',
    w: () => ({paint: 1, cut: 1, heatDown: 1, night: 1, sun: 'none'}),
    chars: () => [{look: AAJI, id: 'q1a', at: [AAJI_X + 0.2, FLOOR + 0.66, -1.6], keys: k1('rest', 'happy'), rot: -86, seed: 1}],
    fx: (f, c) => <Pin c={c} f={f} from={ph('N17', 'a few degrees') - 4} at={[AAJI_X + 1.4, FLOOR + 1.0, -0.4]} lift={2.0} big="1–3 °C" bigColor="#9fe0ff" label="COOLER INSIDE" source="Source: US EPA (homes without AC)" dx={0} />},
  {from: START.N18, cam: [cam([AAJI_X - 0.5, 4.9, 6.4], [AAJI_X - 0.7, 4.2, -1.6], 42), cam([AAJI_X - 0.5, 4.8, 5.8], [AAJI_X - 0.7, 4.2, -1.6], 40)], L: NIGHT, tint: 'night',
    w: () => ({paint: 1, cut: 1, heatDown: 0.6, night: 1, sun: 'none'}),
    chars: () => [{look: AAJI, id: 'q2a', at: [AAJI_X + 0.2, FLOOR + 0.66, -1.6], keys: k1('rest', 'happy'), rot: -86, seed: 1}],
    fx: (f, c) => <Zzz c={c} at={[AAJI_X - 1.6, FLOOR + 1.3, -1.6]} f={f} />},
  // ---- PAYOFF: a knock on her door
  {from: START.N19, cam: [cam([1.0, 9.6, 8.0], [-1.2, 7.4, -1.2], 46), cam([0.6, 9.2, 7.0], [-1.2, 7.5, -1.3], 44)], L: MORNING,
    w: () => ({paint: 1, sun: 'low'}),
    chars: () => [{look: DEV, id: 'k1d', at: [-0.6, ROOF, -0.7], keys: k1('rest', 'guilty'), g: [{at: ph('N19', 'knock') - 2, dur: 10, kind: 'nod'}, {at: ph('N19', 'knock') + 10, dur: 10, kind: 'nod'}], seed: 5}]},
  {from: START.N20, cam: [cam([0.2, 9.0, 7.4], [-0.9, 7.5, -0.6], 44), cam([0.1, 8.9, 6.8], [-0.9, 7.5, -0.6], 42)], L: MORNING,
    w: () => ({paint: 1, sun: 'low'}),
    chars: (f) => [
      {look: AAJI, id: 'k2a', at: [-2.1, ROOF, -0.9], keys: k1('rest', 'sideEye'), seed: 1},
      {look: DEV, id: 'k2d', at: [0.2, ROOF, -0.3], keys: k1('shrug', 'guilty'), talk: talk(f, 'N20'), seed: 5},
    ]},
  // ---- CLOSER: half the street turns white
  {from: START.N21, cam: [cam([3.75, 14, 18], [3.75, 6.5, 0], 50), cam([3.75, 46, 52], [3.75, 4, -2], 50)], L: DAY,
    w: (f) => ({paint: 1, sun: 'high', devWhite: f > START.N21 + 6 ? 1 : 0, others: ramp(f, START.N21 + 10, END('N21') + 6)})},
  {from: START.N22, cam: [cam([2.4, 8.8, 7.6], [1.7, 7.6, 2.0], 44), cam([2.2, 8.6, 6.6], [1.7, 7.7, 2.1], 40)], L: DUSK,
    w: () => ({paint: 1, sun: 'low', devWhite: 1, others: 1}),
    chars: () => [{look: AAJI, id: 'z1a', at: AAJI_SPOT, keys: [{at: 0, pose: 'rest', e: 'neutral'}, {at: ph('N22', 'Stubborn'), e: 'happy'}], g: [{at: ph('N22', 'Again') - 4, dur: 22, kind: 'nod'}], seed: 1}],
    front: ['aajiParapetFront']},
];

function Sparkles({c, f, pts}: {c: Cam; f: number; pts: V3[]}) {
  return (
    <g>
      {pts.map((pt, i) => {
        const p = project(pt, c);
        const k = 0.5 + 0.5 * Math.abs(Math.sin(f / 7 + i * 1.7));
        return <path key={i} d="M 0 -40 L 10 -10 L 40 0 L 10 10 L 0 40 L -10 10 L -40 0 L -10 -10 Z" fill="#ffffff" stroke={INK} strokeWidth={4} transform={`translate(${p.x} ${p.y}) scale(${k})`} />;
      })}
    </g>
  );
}

const WORLD0 = (f: number): World => ({t: f, paint: 0, others: 0, heat: 0, devWhite: 0, cut: 0, heatDown: 0, ice: null, night: 0, sun: 'high', paintTub: false, roller: null, rays: null});
const TINT: Record<string, string> = {
  heat: 'radial-gradient(ellipse 90% 70% at 30% 10%, rgba(255,236,170,0.32) 0%, rgba(255,170,60,0.10) 60%, rgba(160,60,20,0.18) 100%)',
  heatNight: 'rgba(255,140,60,0.08)',
  night: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(0,0,0,0) 40%, rgba(10,14,40,0.35) 100%)',
};

const MUSIC: string | null = null; // 'The Trapezist' (YouTube Audio Library) at 0.12 once its file is in public/music/

const Frame: React.FC = () => {
  const f = useCurrentFrame();
  const si = SHOTS.reduce((acc, s, i) => (f >= s.from ? i : acc), 0);
  const shot = SHOTS[si];
  const end = SHOTS[si + 1]?.from ?? P04_DURATION;
  const k = Math.min(1, (f - shot.from) / Math.max(1, end - shot.from));
  const c = lerpCam(shot.cam[0], shot.cam[1], ease(k));
  const w: World = {...WORLD0(f), ...(shot.w?.(f, k) ?? {})};
  const L = typeof shot.L === 'function' ? shot.L(f, k) : shot.L ?? DAY;
  const chars = (shot.chars?.(f) ?? []).slice().sort((a, b) => {
    const d = (p: V3) => Math.hypot(p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]);
    return d(b.at) - d(a.at);
  });
  const front = shot.front ?? [];
  const chunks = IDS.flatMap((id) => chunkLine(CAPTION[id] ?? TEXT[id], START[id], LINES[id].frames));
  const cap = chunks.find((ch) => f >= ch.from && f < ch.to + 3);
  const fade = (x: number, y: number) => interpolate(f, [x, x + 8, y - 8, y], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: L.bg}}>
      {shot.views ? shot.views.map((v, i) => {
        const vc = lerpCam(v.cam[0], v.cam[1], ease(k));
        return (
          <AbsoluteFill key={i} style={{clipPath: v.top ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)'}}>
            <Layer3D c={vc} L={L} layer="back" front={[]}><Street w={w} /></Layer3D>
            {v.fx && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{v.fx(f, vc)}</svg>}
            <div style={{position: 'absolute', left: 60, top: v.top ? 300 : 1040, fontFamily: 'InterBlack', fontSize: 54, color: v.top ? INK : '#ffffff', background: v.top ? '#f6f4ee' : '#2f3238', border: `6px solid ${INK}`, borderRadius: 18, padding: '8px 24px 4px'}}>{v.label}</div>
          </AbsoluteFill>
        );
      }) : <Layer3D c={c} L={L} layer="back" front={front}><Street w={w} /></Layer3D>}
      {shot.views && <div style={{position: 'absolute', left: 0, right: 0, top: 954, height: 12, background: INK}} />}
      {chars.length > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {chars.map((ch) => <CharFig key={ch.id} ch={ch} c={c} />)}
        </svg>
      )}
      {front.length > 0 && chars.length > 0 && <Layer3D c={c} L={L} layer="front" front={front}><Street w={w} /></Layer3D>}
      {shot.tint && <AbsoluteFill style={{background: TINT[shot.tint]}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.30) 100%)'}} />
      {shot.fx && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{shot.fx(f, c, k)}</svg>}
      {cap && <WordCaption text={cap.text} />}
      {f < START.N02 && <TitleHint text="Why paint a roof nobody sees?" opacity={f < HOLD ? 1 : interpolate(f, [START.N02 - 8, START.N02], [1, 0], clamp)} />}
      <HintLine text="Dark soaks it up. White bounces it back." opacity={fade(START.N10 + 4, END('N11') + 4)} />
    </AbsoluteFill>
  );
};

export const P04WhiteRoof: React.FC = () => {
  const f = useCurrentFrame();
  // --props='{"audioOnly":true}' skips the 3D picture so the sound track renders in seconds
  // (3D frames take ~5 s each; long renders are done in chunks and muxed with this track).
  const audioOnly = Boolean((getInputProps() as {audioOnly?: boolean}).audioOnly);
  return (
    <AbsoluteFill>
      {audioOnly ? null : f < HOLD ? <Freeze frame={0}><Frame /></Freeze> : <Frame />}
      {MUSIC && <Audio src={staticFile(MUSIC)} volume={0.12} />}
      {IDS.map((id) => (
        <Sequence key={id} from={START[id]} layout="none"><Audio src={staticFile(`vo/${DEV_LINES.includes(id) ? 'p04-dev' : 'p04'}/${id}.wav`)} /></Sequence>
      ))}
      {SHOTS.slice(2).map((s, i) => (
        <Sequence key={'c' + i} from={s.from} layout="none"><Audio src={staticFile('sfx/click.wav')} volume={0.2} /></Sequence>
      ))}
      <Sequence from={HOLD + 6} durationInFrames={START.N02 - HOLD - 6} layout="none"><Audio src={staticFile('sfx/swish.wav')} volume={0.35} /></Sequence>
      <Sequence from={START.N05} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
      <Sequence from={START.N07} layout="none"><Audio src={staticFile('sfx/whoosh.wav')} volume={0.6} /></Sequence>
      <Sequence from={START.N09 + 12} durationInFrames={START.N10 + 10 - START.N09 - 12} layout="none"><Audio src={staticFile('sfx/ticks.wav')} volume={0.4} /></Sequence>
      <Sequence from={ph('N12', 'sixty-six')} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={ph('N13', 'twenty-eight')} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={START.N15} durationInFrames={START.N17 - START.N15} layout="none"><Audio src={staticFile('sfx/buzz.wav')} loop volume={0.18} /></Sequence>
      <Sequence from={ph('N17', 'a few degrees') - 4} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.5} /></Sequence>
      <Sequence from={ph('N19', 'knock') - 2} layout="none"><Audio src={staticFile('sfx/thud.wav')} volume={0.7} /></Sequence>
      <Sequence from={ph('N19', 'knock') + 10} layout="none"><Audio src={staticFile('sfx/thud.wav')} volume={0.7} /></Sequence>
      {[0.05, 0.18, 0.3, 0.42, 0.52, 0.62, 0.7, 0.78].map((q, i) => (
        <Sequence key={'p' + i} from={Math.round(START.N21 + 10 + q * (END('N21') + 6 - START.N21 - 10))} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.35} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
