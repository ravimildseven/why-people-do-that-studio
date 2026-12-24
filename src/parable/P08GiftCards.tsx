import React from 'react';
import {AbsoluteFill, Audio, Freeze, Sequence, getInputProps, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AAJI, DEV} from '../cast';
import {INK, Look} from '../kit/Person';
import {Gesture, Key} from '../kinetic/RigActor';
import {Cam, Layer3D, Lights, V3, ease, lerpCam, project, pxHeight} from '../three/kit';
import {Cafe, DR, DrawerWall, Hall, S, TERMINAL, inDrawer} from '../three/Drawer';
import {CharFig, orbit, rnd} from './P05ReusedOil';
import type {Char} from './P05ReusedOil';
import {Arm, FactCard, Grip, holdPts, reach, rigAt} from './P06DryerLint';
import {Fluff, P2, mix2} from './Lint';
import {CAL_DAY, Calendar, Card2, Card3, CardKind, Clock, Mug, Note, Phone, WalletBack, WalletFront, YearPip} from './GiftCard';
import {TitleHint} from './ParableKit';
import {WordCaption, chunkLine} from './Caption';
import lines from '../../public/vo/p08/lines.json';
import devLines from '../../public/vo/p08-dev/lines.json';
import aajiLines from '../../public/vo/p08-aaji/lines.json';

// P08 "He Threw a Gift Card in a Drawer": parable #7, unused gift cards (episodes/p08-gift-cards/SCRIPT.md).
// Same format as P06: frames 0–29 hold a mid-action frame (the thumbnail), then motion. Sets in src/three/Drawer.tsx,
// props in GiftCard.tsx, arms solved with reach() from P06.

const IDS = Array.from({length: 18}, (_, i) => `N${String(i + 1).padStart(2, '0')}`);
type Line = {seconds: number; frames: number; mouth: number[]};
const LINES = {...(lines as Record<string, Line>), ...(devLines as Record<string, Line>), ...(aajiLines as Record<string, Line>)};
const VO_DIR = (id: string) => (id in devLines ? 'p08-dev' : id in aajiLines ? 'p08-aaji' : 'p08');
export const TEXT: Record<string, string> = {
  N01: 'You just threw away money.',
  N02: "It's just a gift card. I'll use it later.",
  N03: 'It was his Christmas gift. Straight into the drawer.',
  N04: 'Later? Then what are these?',
  N05: 'Two more old cards. Never used.',
  N06: "Forty-three percent of Americans have an unused gift card. On average, they're holding two hundred forty-four dollars.",
  N07: 'So Dev checks a balance.',
  N08: "Wait. There's still money on this?",
  N09: 'About twenty-seven billion dollars sits unspent. And in the U.S., most gift card money has to last at least five years.',
  N10: "So it isn't lost money yet. It's money with a clock.",
  N11: 'Cards get misplaced. Stores close. The drawer is where it dies.',
  N12: 'So put the card in the front of your wallet.',
  N13: 'Take a photo of it.',
  N14: 'And circle a day in January to spend it.',
  N15: 'Aaji spends hers on tea for two.',
  N16: 'Dev pays for the cake. With the card from the drawer.',
  N17: 'Stubborn, and right. Again.',
  N18: "Now it's a gift.",
};
const HOLD = 30;
const GAP: Record<string, number> = {N01: HOLD + 2, N02: 20, N03: 14, N04: 20, N05: 16, N06: 18, N07: 24, N08: 26, N09: 24, N10: 24, N11: 20, N12: 26, N13: 24, N14: 24, N15: 24, N16: 24, N17: 20, N18: 18};
const START: Record<string, number> = {};
let t0 = 0;
IDS.forEach((id) => {
  t0 += GAP[id];
  START[id] = t0;
  t0 += LINES[id].frames;
});
export const P08_DURATION = t0 + 34;
export const P08_START = START;
const END = (id: string) => START[id] + LINES[id].frames;
const ph = (id: string, phrase: string) => {
  const i = TEXT[id].indexOf(phrase);
  if (i < 0) throw new Error(`phrase not found: ${phrase}`);
  return Math.round(START[id] + (i / TEXT[id].length) * LINES[id].frames);
};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ramp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {...clamp, easing: ease});
// a quick pop that overshoots a little
const popIn = (f: number, a: number, d = 9) => {
  const t = Math.min(1, Math.max(0, (f - a) / d));
  return t <= 0 ? 0 : 1 - (1 - t) ** 3 + 0.14 * Math.sin(t * Math.PI);
};
const talk = (f: number, id: string) => (f >= START[id] && f < END(id) ? LINES[id].mouth[f - START[id]] ?? 0 : 0);
const P = (p: V3, c: Cam): P2 => {
  const q = project(p, c);
  return [q.x, q.y];
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------------------------------------------------------------- light, cast
const HOME: Lights = {sky: '#fff0dc', ground: '#a9785a', hemi: 1.2, sun: '#ffe2b8', sunI: 1.65, sunPos: [-2.6, 5.5, 5], fog: '#e3c59a', fogNear: 80, fogFar: 160, bg: '#e3c59a', shadowSize: 3};
const TEA: Lights = {sky: '#fff3e2', ground: '#8f7a66', hemi: 1.25, sun: '#ffd9a0', sunI: 1.6, sunPos: [2.4, 5.2, 5], fog: '#7fa39a', fogNear: 80, fogFar: 160, bg: '#7fa39a', shadowSize: 3};
const UP = 0.46;
const LEFT: V3 = [-0.42, UP, -1.0];
const RIGHT: V3 = [0.42, UP, -1.0];
const MID: V3 = [0.02, UP, -1.0];
const U = (c: Cam) => rigAt(MID, c).s;
type A = NonNullable<Key['arms']>;
const DOWN: A['L'] = {upper: 12, fore: 6, hand: 'open'};
const HIP: A['L'] = {upper: 52, fore: -38, hand: 'fist'};
const one = (e: Key['e'], arms?: A): Key[] => [{at: 0, pose: 'rest', e, arms}];
// where a solved arm's elbow is on screen (to grip a wrist)
const wristOf = (look: Look, at: V3, c: Cam, side: -1 | 1, a: A['L'], hand: P2, k = 0.4): P2 => {
  const r = rigAt(at, c), up = (a.upper * Math.PI) / 180;
  return mix2(hand, [r.x + side * (76 * (look.bodyW ?? 1) + Math.sin(up) * 88) * r.s, r.y + (-318 + Math.cos(up) * 88) * r.s], k);
};

// ---------------------------------------------------------------- shots
type Shot = {
  from: number;
  cam: [Cam, Cam];
  L?: Lights;
  world: (f: number) => React.ReactNode;
  chars?: (f: number, c: Cam) => Char[];
  fx?: (f: number, c: Cam) => React.ReactNode;
};
const HOOK = orbit([0.07, 1.42, -0.5], 3.0, 0, 9, 52);
const HOOK2 = orbit([0.06, 1.43, -0.5], 2.88, 0, 9, 52);
const TWO: [Cam, Cam] = [orbit([0.06, 1.47, -0.5], 2.84, 3, 7, 50), orbit([0.05, 1.48, -0.5], 2.72, 1, 7, 50)];
const SOLO: [Cam, Cam] = [orbit([0.08, 1.46, -0.5], 2.75, -4, 6, 48), orbit([0.08, 1.46, -0.5], 2.6, -2, 6, 48)];
// the shrug, aimed a little higher so the hair stays clear of the headline
const SHRUG: [Cam, Cam] = [orbit([0.08, 1.53, -0.5], 2.78, -4, 6, 48), orbit([0.08, 1.54, -0.5], 2.66, -2, 6, 48)];
const DESK: [Cam, Cam] = [orbit([0, 1.1, -0.7], 1.9, 0, 32, 40), orbit([0, 1.1, -0.7], 1.78, 0, 32, 40)];
const hall = (o: {open?: number; old?: boolean; red?: boolean} = {}) => <Hall open={o.open} oldCards={o.old !== false} red={o.red} />;

// hook: Dev's hand has just let go; Aaji has his wrist, a moment too late
const TOSS: V3 = [-0.06, 1.25, -0.62];
const MIDAIR: V3 = [-0.06, 0.985, -0.36];
const LAND: V3 = [...inDrawer(0, 0.2)] as V3;
const hookHand = (f: number, c: Cam): P2 => P([TOSS[0] + 0.012 * Math.sin(f / 5) * ramp(f, HOLD, HOLD + 10), TOSS[1] - 0.03 * ramp(f, HOLD, HOLD + 8), TOSS[2]], c);
const devToss = (c: Cam, f: number) => ({...reach(DEV, RIGHT, c, -1, hookHand(f, c), -1), hand: 'open' as const});
const hookFx = (f: number, c: Cam) => {
  const u = U(c), h = hookHand(f, c), k = Math.min(1, Math.max(0, (f - HOLD + 1) / 13));
  const p = lerp3(MIDAIR, LAND, k), w = wristOf(DEV, RIGHT, c, -1, devToss(c, f), h);
  const s = P(p, c);
  p[1] += 0.1 * Math.sin(k * Math.PI);
  return (
    <g>
      {k < 0.7 && [-1, 0, 1].map((i) => <path key={i} d={`M ${s[0] + (92 + i * 22) * u} ${s[1] + (-44 + i * 20) * u} q ${22 * u} ${-14 * u} ${34 * u} ${-40 * u}`} fill="none" stroke="#ffffff" strokeWidth={7 * u} strokeLinecap="round" opacity={0.9 * (1 - k)} />)}
      <Card3 c={c} p={p} w={0.38 - 0.13 * k} tip={0.1 + 0.9 * k} rot={-24 + 30 * k} kind="xmas" />
      <Grip at={w} u={u * 1.08} look={AAJI} rot={-58} />
    </g>
  );
};

// a big card or phone held in a close-up, with an arm from the frame edge
const FixCard: React.FC<{at: P2; w: number; rot: number; kind: CardKind; dusty?: number; hold: P2; from: P2; look: Look}> = ({at, w, rot, kind, dusty, hold, from, look}) => (
  <g>
    <Card2 at={at} w={w} rot={rot} kind={kind} dusty={dusty} />
    <Arm to={hold} from={from} look={look} w={112} />
  </g>
);

const FACT1 = START.N06 + 4;
const FACT2 = START.N09 + 4;
const CLOCK_AT = ph('N10', "It's money") + 6;
const SHUT = ph('N11', 'The drawer') + 22;
const FLASH = ph('N13', 'photo');
const PAY_A = START.N15 + 14;
const PAY_D = START.N16 + 14;

// someone behind the counter holds a card to the reader
const payer = (look: Look, id: string, at: V3, side: -1 | 1, f: number, c: Cam, t: number, e: Key['e'], lookAt: [number, number]): Char => ({
  look, id, at, seed: 1, lookAt, keys: one(e, side === 1 ? {L: DOWN, R: reach(look, at, c, 1, payHand(side, f, c, t), -1)} : {L: reach(look, at, c, -1, payHand(side, f, c, t), -1), R: DOWN}),
});
const payHand = (side: -1 | 1, f: number, c: Cam, t: number): P2 => {
  const k = ramp(f, t - 14, t) - 0.45 * ramp(f, t + 14, t + 30);
  return P([TERMINAL[0] - side * (0.3 - 0.13 * k), TERMINAL[1] + 0.3 - 0.13 * k, TERMINAL[2]], c);
};
const payFx = (f: number, c: Cam, side: -1 | 1, look: Look, kind: CardKind, t: number) => {
  const u = U(c), h = payHand(side, f, c, t), ok = popIn(f, t + 2), scr = P([TERMINAL[0], TERMINAL[1] + 0.02, TERMINAL[2]], c);
  return (
    <g>
      <Card2 at={[h[0] + side * 46 * u, h[1] + 12 * u]} w={118 * u} rot={side * 14} kind={kind} />
      <Grip at={h} u={u} look={look} rot={side * -30} />
      {ok > 0 && f < t + 40 && (
        <g transform={`translate(${scr[0]} ${scr[1] - 130 * u}) scale(${ok * u})`}>
          <circle r={36} fill="#3fae72" stroke={INK} strokeWidth={6} />
          <path d="M -16 1 L -4 13 L 17 -12" fill="none" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};
const cheers = (f: number, side: -1 | 1, c: Cam): P2 => {
  const k = ramp(f, START.N17 - 4, START.N17 + 10), b = 0.03 * Math.sin(Math.min(1, Math.max(0, (f - START.N17 - 10) / 10)) * Math.PI);
  return P([side * (0.27 - 0.13 * k + b) + 0.01, 1.1 + 0.13 * k + 0.006 * Math.sin(f / 7), -0.55], c);
};

const SHOTS: Shot[] = [
  // 1. standoff: the card is in the air, her hand is on his wrist
  {
    from: 0, cam: [HOOK, HOOK2], world: () => hall(),
    chars: (f, c) => {
      const a = devToss(c, f), h = hookHand(f, c), w = wristOf(DEV, RIGHT, c, -1, a, h);
      return [
        {look: AAJI, id: 'a', at: LEFT, keys: one('stern', {L: HIP, R: reach(AAJI, LEFT, c, 1, w, -1)}), seed: 1, lookAt: [0.85, -0.1], g: [{kind: 'shake', at: HOLD + 12, dur: 26}]},
        {look: DEV, id: 'd', at: RIGHT, keys: one('sideEye', {L: a, R: HIP}), seed: 5, lookAt: [-0.85, 0]},
      ];
    },
    fx: hookFx,
  },
  // Dev shrugs it off
  {
    from: START.N02 - 6, cam: SHRUG, world: () => hall({red: true}),
    chars: (f) => [{look: DEV, id: 'd', at: [0.08, UP, -1.0], keys: [{at: 0, pose: 'rest', e: 'sideEye'}, {at: START.N02 + 2, pose: 'rest', e: 'sideEye'}, {at: START.N02 + 12, pose: 'shrug', e: 'sideEye'}], talk: talk(f, 'N02'), g: [{kind: 'tilt', at: ph('N02', "I'll use") - 2, dur: 34}], seed: 5, lookAt: [-0.4, 0]}],
  },
  // into the drawer, and a push
  {
    from: START.N03 - 6, cam: [orbit([0, 0.86, -0.2], 2.0, -6, 42, 40), orbit([0, 0.86, -0.2], 1.8, -2, 42, 40)],
    world: (f) => hall({red: true, open: DR.max - 0.26 * ramp(f, ph('N03', 'Straight'), END('N03') + 2)}),
    fx: (f, c) => {
      const z = S.z1 + DR.max - 0.26 * ramp(f, ph('N03', 'Straight'), END('N03') + 2) + 0.06;
      const k = ramp(f, ph('N03', 'Straight') - 16, ph('N03', 'Straight') - 2);
      return <Arm to={P([0.24, 0.8, z + 0.3 * (1 - k)], c)} from={[1160, 1560 + 200 * (1 - k)]} look={DEV} w={120} />;
    },
  },
  // Aaji fishes out two more
  {
    from: START.N04 - 12, cam: TWO, world: (f) => hall({old: f < START.N04 + 4}),
    chars: (f, c) => {
      const h = fished(f, c);
      return [
        {look: AAJI, id: 'a', at: LEFT, keys: one('stern', {L: reach(AAJI, LEFT, c, -1, h[0], 1), R: reach(AAJI, LEFT, c, 1, h[1], 1)}), talk: talk(f, 'N04'), seed: 1, lookAt: [0.8, 0]},
        {look: DEV, id: 'd', at: RIGHT, keys: [{at: 0, pose: 'rest', e: 'curious'}, {at: START.N04 + 26, pose: 'rest', e: 'guilty'}], seed: 5, lookAt: [-0.8, 0.4]},
      ];
    },
    fx: (f, c) => {
      const h = fished(f, c), u = U(c), k = ramp(f, START.N04 - 8, START.N04 + 14);
      if (k < 0.12) return null;
      return (
        <g>
          <Card2 at={[h[0][0] + 6 * u, h[0][1] - 40 * u]} w={136 * u} rot={-12 + 3 * Math.sin(f / 5)} kind="star" />
          <Card2 at={[h[1][0] - 4 * u, h[1][1] - 40 * u]} w={136 * u} rot={12 + 3 * Math.sin(f / 5 + 1)} kind="leaf" />
          <Grip at={h[0]} u={u} look={AAJI} /><Grip at={h[1]} u={u} look={AAJI} />
          <Fluff at={mix2(h[0], h[1], 0.5)} f={f} f0={START.N04 + 6} u={u} n={12} seed={3} />
        </g>
      );
    },
  },
  {
    from: START.N05 - 6, cam: DESK, world: () => hall({open: 0, old: false}),
    fx: (f) => {
      const k = popIn(f, START.N05 - 6, 12), d = 1 - ramp(f, ph('N05', 'Never'), ph('N05', 'Never') + 16);
      return (
        <g>
          <FixCard at={[330, 700 + 500 * (1 - k)]} w={470} rot={-9 + Math.sin(f / 9)} kind="star" dusty={0.35 + 0.65 * d} hold={[180, 850 + 500 * (1 - k)]} from={[-120, 1320]} look={AAJI} />
          <FixCard at={[660, 960 + 600 * (1 - k)]} w={470} rot={8 + Math.sin(f / 9 + 1)} kind="leaf" dusty={0.35 + 0.65 * d} hold={[820, 1090 + 600 * (1 - k)]} from={[1200, 1500]} look={AAJI} />
          <Fluff at={[360, 660]} f={f} f0={ph('N05', 'Never') - 2} u={2.6} n={18} />
          <Fluff at={[660, 940]} f={f} f0={ph('N05', 'Never') + 3} u={2.6} n={18} seed={7} />
        </g>
      );
    },
  },
  // 2. card 1, pinned to the drawer
  {
    from: START.N06 - 8, cam: [orbit([0, 1.2, -0.25], 2.3, 0, 26, 40), orbit([0, 1.2, -0.25], 2.05, 0, 26, 40)], world: () => hall({red: true}),
    fx: (f, c) => (
      <FactCard c={c} at={inDrawer(0, 0.2)} f={f} from={FACT1} y={300} source="Source: Bankrate survey, 2024" rows={[[{hi: '43%'}, ' of Americans'], ['have an unused'], ['gift card. Average'], ['value: ', {hi: '$244.'}]]} />
    ),
  },
  // Dev checks a balance
  {
    from: START.N07 - 8, cam: DESK, world: () => hall({open: 0, old: false}),
    fx: (f) => {
      const k = popIn(f, START.N07 - 8, 12), got = END('N07') - 2, scan = (f - START.N07 + 6) / 18;
      return (
        <g>
          <Card2 at={[250, 1010 + 500 * (1 - k)]} w={400} rot={-10} kind="xmas" />
          <Arm to={[120, 1130 + 500 * (1 - k)]} from={[-140, 1560]} look={DEV} w={112} />
          <Phone at={[620, 760 + 600 * (1 - k)]} h={820} rot={5} id="bal">
            {f < got ? (
              <g>
                <g transform="translate(0 -60)"><Card2 at={[0, 0]} w={210} kind="xmas" /></g>
                <rect x={-112} y={-132 + 130 * Math.abs((scan % 2) - 1)} width={224} height={9} rx={4} fill="#3fae72" />
                {[0, 1, 2].map((i) => <circle key={i} cx={-36 + i * 36} cy={96} r={11} fill="#4d5b68" opacity={0.3 + 0.7 * Math.max(0, Math.sin(f / 4 - i * 0.9))} />)}
              </g>
            ) : (
              <g>
                {[2, 1, 0].map((i) => <Note key={i} at={[i * 6 - 6, -20 - i * 42]} w={200 * popIn(f, got + i * 3)} rot={i * 5 - 5} />)}
                <g transform={`translate(0 130) scale(${popIn(f, got + 6)})`}><circle r={44} fill="#3fae72" stroke={INK} strokeWidth={8} /><path d="M -19 1 L -5 16 L 21 -14" fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></g>
              </g>
            )}
          </Phone>
          <Arm to={[800, 1030 + 600 * (1 - k)]} from={[1200, 1500]} look={DEV} w={112} />
        </g>
      );
    },
  },
  {
    from: START.N08 - 8, cam: SOLO, world: () => hall({open: 0}),
    chars: (f, c) => [{look: DEV, id: 'd', at: [0.08, UP, -1.0], keys: one('shocked', {L: reach(DEV, [0.08, UP, -1.0], c, -1, P([-0.16, 1.2, -0.6], c), 1), R: reach(DEV, [0.08, UP, -1.0], c, 1, P([0.34, 1.2, -0.6], c), 1)}), talk: talk(f, 'N08'), g: [{kind: 'bounce', at: START.N08 - 6, dur: 16}], seed: 5, lookAt: f > ph('N08', 'still') ? [0, 0] : [-0.5, 0.5]}],
    fx: (f, c) => {
      const u = U(c), a = P([-0.16, 1.2, -0.6], c), b = P([0.34, 1.2, -0.6], c);
      return (
        <g>
          <Phone at={[a[0] - 4 * u, a[1] - 40 * u]} h={170 * u} rot={-7} id="pb" back />
          <Card2 at={[b[0] + 4 * u, b[1] - 34 * u]} w={132 * u} rot={9} kind="xmas" />
          <Grip at={a} u={u} look={DEV} /><Grip at={b} u={u} look={DEV} />
          {[0, 1, 2, 3].map((i) => {
            const t = ((f - START.N08 + i * 14) % 56) / 56;
            return f > START.N08 - 4 ? <Note key={i} at={[b[0] + 10 * u + (i % 2 ? 26 : -16) * u + Math.sin(f / 8 + i) * 12, b[1] - 80 * u - t * 230 * u]} w={62 * u} rot={Math.sin(f / 7 + i) * 16} o={t > 0.75 ? (1 - t) * 4 : Math.min(1, t * 6)} /> : null;
          })}
        </g>
      );
    },
  },
  // 3. card 2: one drawer becomes a wall of them
  {
    from: START.N09 - 10, cam: [orbit([0.0, 0.0, 0], 1.7, 0, 0, 40), orbit([0, 0.1, 0], 5.0, 0, 0, 40)], world: (f) => <DrawerWall amount={ramp(f, START.N09 - 6, START.N09 + 70)} />,
    fx: (f, c) => (
      <g>
        <FactCard c={c} at={[0, 0.12, 0.1]} f={f} from={FACT2} y={210} source="Source: Bankrate 2024; CARD Act" rows={[['About ', {hi: '$27 billion'}], ['sits unspent. Federal'], ['law: funds last at'], ['least ', {hi: '5 years.'}]]} />
        {Array.from({length: 5}).map((_, i) => <YearPip key={i} at={[220 + i * 140, 800]} k={popIn(f, ph('N09', 'at least') + i * 6)} f={f} />)}
      </g>
    ),
  },
  // not lost: money with a clock
  {
    from: START.N10 - 8, cam: TWO, world: () => hall(),
    chars: (f, c) => [
      {look: AAJI, id: 'a', at: LEFT, keys: one('neutral', {L: HIP, R: reach(AAJI, LEFT, c, 1, P([0.0, 1.2, -0.6], c), -1)}), seed: 1, lookAt: [0.6, 0.3], g: [{kind: 'nod', at: CLOCK_AT, dur: 22}]},
      {look: DEV, id: 'd', at: RIGHT, keys: [{at: 0, pose: 'rest', e: 'neutral'}, {at: CLOCK_AT + 4, pose: 'rest', e: 'curious'}], seed: 5, lookAt: [-0.7, 0.5]},
    ],
    fx: (f, c) => {
      const u = U(c), h = P([0.0, 1.2, -0.6], c), q: P2 = [h[0] + 2 * u, h[1] - 36 * u];
      return <g><Clock at={q} r={92 * u} k={1 - 0.3 * ramp(f, CLOCK_AT, START.N11)} f={f} pop={popIn(f, CLOCK_AT)} /><Card2 at={q} w={128 * u} rot={-4 + 2 * Math.sin(f / 8)} kind="xmas" /><Grip at={h} u={u} look={AAJI} /></g>;
    },
  },
  // the drawer is where it dies
  {
    from: START.N11 - 6, cam: [orbit([0, 0.9, -0.2], 2.3, 5, 34, 40), orbit([0, 0.88, -0.25], 1.95, 0, 30, 40)],
    world: (f) => hall({red: true, open: DR.max * (1 - ramp(f, SHUT - 14, SHUT))}),
    fx: (f, c) => {
      const gone = ramp(f, SHUT - 12, SHUT - 4), q = P(inDrawer(0, 0.2, DR.max * (1 - ramp(f, SHUT - 14, SHUT))), c);
      return (
        <g>
          <rect width={1080} height={1920} fill="#141830" opacity={0.42 * ramp(f, SHUT - 8, SHUT + 8)} />
          <Clock at={q} r={215 - 40 * gone} k={0.7 - 0.66 * ramp(f, START.N11 - 4, SHUT - 10) - 0.04 * gone} f={gone < 1 ? f : 0} pop={1} />
        </g>
      );
    },
  },
  // 4. the fix: front of the wallet
  {
    from: START.N12 - 8, cam: DESK, world: () => hall({open: 0, old: false}),
    fx: (f) => {
      const k = ramp(f, START.N12 + 6, ph('N12', 'front') + 12), y = -520 + 480 * k, off = ramp(f, ph('N12', 'front') + 18, ph('N12', 'front') + 34);
      return (
        <g transform="translate(500 900) scale(1.12)">
          <WalletBack />
          <Card2 at={[0, y]} w={430} rot={-6 * (1 - k)} kind="xmas" />
          <WalletFront />
          <Arm to={[190 + 300 * off, y - 90 - 200 * off]} from={[760, y - 520]} look={DEV} w={104} />
        </g>
      );
    },
  },
  // a photo of it
  {
    from: START.N13 - 10, cam: DESK, world: () => hall({open: 0, old: false}),
    fx: (f) => {
      const k = popIn(f, START.N13 - 10, 12), snap = f >= FLASH, fl = snap ? Math.max(0, 1 - (f - FLASH) / 9) : 0;
      return (
        <g>
          <Card2 at={[250, 1060]} w={430} rot={-7} kind="xmas" />
          <Phone at={[580, 740 + 700 * (1 - k)]} h={860} rot={3} id="cam">
            <rect x={-130} y={-276} width={260} height={552} fill={snap ? '#fbf6ea' : '#a5673f'} />
            <Card2 at={[0, -50]} w={snap ? 206 : 190} rot={snap ? 0 : -7 + 2 * Math.sin(f / 4)} kind="xmas" />
            {!snap && [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y], i) => <path key={i} d={`M ${x * 116} ${-50 + y * 60} L ${x * 116} ${-50 + y * 88} L ${x * 88} ${-50 + y * 88}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" />)}
            <circle cx={0} cy={206} r={34} fill="#ffffff" stroke={INK} strokeWidth={7} />
            <circle cx={0} cy={206} r={snap ? 18 : 24} fill="#cf3f45" />
          </Phone>
          <Arm to={[770, 1010 + 700 * (1 - k)]} from={[1200, 1480]} look={DEV} w={112} />
          <rect width={1080} height={1920} fill="#ffffff" opacity={fl * 0.85} />
        </g>
      );
    },
  },
  // a January date, circled
  {
    from: START.N14 - 8, cam: [orbit([0.3, 1.7, -1.2], 2.2, 0, 0, 40), orbit([0.3, 1.7, -1.2], 2.05, 0, 0, 40)], world: () => hall({open: 0}),
    fx: (f) => {
      const a = ph('N14', 'circle') - 2, r = ramp(f, a, a + 26), th = -0.9 - r * Math.PI * 2.2;
      const s = 1.02, o: P2 = [490, 800], tip: P2 = [o[0] + (CAL_DAY[0] + Math.cos(th) * 66) * s, o[1] + (CAL_DAY[1] + Math.sin(th) * 64) * s];
      const away = ramp(f, a + 32, a + 48), hand: P2 = [tip[0] + 92 + 260 * away, tip[1] + 130 + 260 * away];
      return (
        <g>
          <g transform={`translate(${o[0]} ${o[1]}) scale(${s}) rotate(-1.5)`}><Calendar ring={r} /></g>
          <line x1={hand[0] + 34} y1={hand[1] + 48} x2={hand[0] - 78} y2={hand[1] - 110} stroke={INK} strokeWidth={40} strokeLinecap="round" />
          <line x1={hand[0] + 34} y1={hand[1] + 48} x2={hand[0] - 66} y2={hand[1] - 93} stroke="#cf3f45" strokeWidth={26} strokeLinecap="round" />
          <Arm to={hand} from={[1220, 1560]} look={AAJI} w={112} />
        </g>
      );
    },
  },
  // 5. tea for two, on Aaji's card
  {
    from: START.N15 - 10, cam: [HOOK, HOOK2], L: TEA, world: (f) => <Cafe tea={ramp(f, PAY_A + 6, PAY_A + 24)} />,
    chars: (f, c) => [
      payer(AAJI, 'a', LEFT, 1, f, c, PAY_A, 'neutral', [0.6, 0.6]),
      {look: DEV, id: 'd', at: RIGHT, keys: [{at: 0, pose: 'rest', e: 'curious'}, {at: PAY_A + 14, pose: 'rest', e: 'happy'}], seed: 5, lookAt: [-0.5, 0.6]},
    ],
    fx: (f, c) => payFx(f, c, 1, AAJI, 'sun', PAY_A),
  },
  // cake, on the rescued card
  {
    from: START.N16 - 8, cam: TWO, L: TEA, world: (f) => <Cafe tea={1} cake={ramp(f, PAY_D + 8, PAY_D + 28)} />,
    chars: (f, c) => [
      {look: AAJI, id: 'a', at: LEFT, keys: [{at: 0, pose: 'rest', e: 'neutral'}, {at: PAY_D + 20, pose: 'rest', e: 'happy'}], seed: 1, lookAt: [0.6, 0.4]},
      payer(DEV, 'd', RIGHT, -1, f, c, PAY_D, 'neutral', [-0.6, 0.6]),
    ],
    fx: (f, c) => payFx(f, c, -1, DEV, 'xmas', PAY_D),
  },
  // sign-off and closer
  {
    from: START.N17 - 8, cam: [HOOK, orbit([0.05, 1.45, -0.5], 2.7, 0, 8, 52)], L: TEA, world: () => <Cafe cake={1} reader={false} />,
    chars: (f, c) => [
      {look: AAJI, id: 'a', at: LEFT, keys: [{at: 0, pose: 'rest', e: 'neutral', arms: {L: DOWN, R: reach(AAJI, LEFT, c, 1, cheers(f, -1, c), -1)}}, {at: END('N18') + 2, pose: 'rest', e: 'happy', arms: {L: DOWN, R: reach(AAJI, LEFT, c, 1, cheers(f, -1, c), -1)}}], talk: talk(f, 'N18'), g: [{kind: 'nod', at: ph('N17', 'Again') - 2, dur: 20}], seed: 1, lookAt: f > START.N18 - 6 ? [0.7, 0] : [0.5, 0.3]},
      {look: DEV, id: 'd', at: RIGHT, keys: one('happy', {L: reach(DEV, RIGHT, c, -1, cheers(f, 1, c), -1), R: DOWN}), seed: 5, g: [{kind: 'nod', at: END('N18') + 2, dur: 20}]},
    ],
    fx: (f, c) => {
      const u = U(c), a = cheers(f, -1, c), b = cheers(f, 1, c), hit = START.N17 + 12;
      return (
        <g>
          <Mug at={[a[0] + 30 * u, a[1] - 4 * u]} u={u * 0.62} col="#c94f4f" side={-1} f={f} rot={4} />
          <Mug at={[b[0] - 30 * u, b[1] - 4 * u]} u={u * 0.62} col="#3f8f86" side={1} f={f + 9} rot={-4} />
          <Grip at={a} u={u} look={AAJI} rot={-70} /><Grip at={b} u={u} look={DEV} rot={70} />
          {f >= hit && f < hit + 12 && [-50, -20, 20, 50].map((d, i) => {
            const m = mix2(a, b, 0.5), t = (f - hit) / 12, r0 = (62 + 40 * t) * u, r1 = (84 + 46 * t) * u, an = ((d - 90) * Math.PI) / 180;
            return <line key={i} x1={m[0] + Math.cos(an) * r0} y1={m[1] + Math.sin(an) * r0} x2={m[0] + Math.cos(an) * r1} y2={m[1] + Math.sin(an) * r1} stroke="#ffffff" strokeWidth={8 * u} strokeLinecap="round" opacity={1 - t} />;
          })}
        </g>
      );
    },
  },
];
function fished(f: number, c: Cam): [P2, P2] {
  const k = ramp(f, START.N04 - 8, START.N04 + 14);
  return holdPts(c, [LEFT[0] + 0.17, 0, 0], 0.5, 0.93 + 0.27 * k + 0.008 * Math.sin(f / 6));
}

// ---------------------------------------------------------------- frame
// 'The Trapezist' goes here (gain 0.12) once the file is in public/music/. Never the P01 Pizzicato bed (claimed).
const MUSIC: string | null = null;
const CHUNKS = IDS.flatMap((id) => chunkLine(TEXT[id], START[id], LINES[id].frames));

const Frame: React.FC = () => {
  const f = useCurrentFrame();
  const si = SHOTS.reduce((acc, s, i) => (f >= s.from ? i : acc), 0);
  const shot = SHOTS[si];
  const end = SHOTS[si + 1]?.from ?? P08_DURATION;
  const a = si ? shot.from : HOLD - 1;
  const c = lerpCam(shot.cam[0], shot.cam[1], ease(Math.max(0, Math.min(1, (f - a) / Math.max(1, end - a)))));
  const L = shot.L ?? HOME;
  const chars = shot.chars?.(f, c) ?? [];
  const split = chars.length > 0;
  const world = shot.world(f);
  const cap = CHUNKS.find((ch) => f >= ch.from && f < ch.to + 3);
  return (
    <AbsoluteFill style={{background: L.bg}}>
      <Layer3D c={c} L={L} layer="back" front={split ? ['machine'] : []}>{world}</Layer3D>
      {split && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{chars.map((ch) => <CharFig key={ch.id} ch={ch} c={c} />)}</svg>}
      {split && <Layer3D c={c} L={L} layer="front" front={['machine']}>{world}</Layer3D>}
      {shot.fx && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{shot.fx(f, c)}</svg>}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 62% at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.22) 100%)'}} />
      {cap && <WordCaption text={cap.text} />}
      {f < START.N04 - 12 && <TitleHint text="Why is there money in your drawer?" size={84} opacity={f < HOLD ? 1 : interpolate(f, [START.N04 - 22, START.N04 - 12], [1, 0], clamp)} />}
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{at: number; file: string; v: number; dur?: number}> = ({at, file, v, dur}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={dur} layout="none"><Audio src={staticFile(`sfx/${file}.wav`)} volume={v} /></Sequence>
);
export const P08GiftCards: React.FC = () => {
  const f = useCurrentFrame();
  // --props='{"audioOnly":true}' skips the 3D picture so the sound track renders fast (chunked 3D renders)
  const audioOnly = Boolean((getInputProps() as {audioOnly?: boolean}).audioOnly);
  return (
    <AbsoluteFill>
      {audioOnly ? null : f < HOLD ? <Freeze frame={0}><Frame /></Freeze> : <Frame />}
      {MUSIC && <Audio src={staticFile(MUSIC)} volume={0.12} />}
      {IDS.map((id) => <Sequence key={id} from={START[id]} layout="none"><Audio src={staticFile(`vo/${VO_DIR(id)}/${id}.wav`)} /></Sequence>)}
      {SHOTS.slice(1).map((s, i) => <Sfx key={i} at={s.from} file="click" v={0.2} />)}
      <Sfx at={HOLD} file="swish" v={0.4} />
      <Sfx at={HOLD + 12} file="clack" v={0.4} />
      <Sfx at={ph('N03', 'Straight') + 4} file="creak" v={0.25} dur={30} />
      <Sfx at={START.N04 - 6} file="swish" v={0.4} />
      <Sfx at={ph('N05', 'Never')} file="whoosh" v={0.25} />
      <Sfx at={FACT1} file="ding" v={0.55} />
      <Sfx at={END('N07') - 2} file="pop" v={0.5} />
      <Sfx at={FACT2} file="ding" v={0.55} />
      {Array.from({length: 5}).map((_, i) => <Sfx key={'y' + i} at={ph('N09', 'at least') + i * 6} file="pop" v={0.22} />)}
      <Sfx at={CLOCK_AT} file="ticks" v={0.3} dur={SHUT - 6 - CLOCK_AT} />
      <Sfx at={SHUT - 2} file="thud" v={0.6} />
      <Sfx at={ph('N12', 'front') + 8} file="swish" v={0.4} />
      <Sfx at={FLASH} file="clack" v={0.5} />
      <Sfx at={ph('N14', 'circle')} file="swish" v={0.35} />
      <Sfx at={PAY_A + 2} file="ding" v={0.4} />
      <Sfx at={PAY_D + 2} file="ding" v={0.4} />
      <Sfx at={START.N17 + 11} file="clack" v={0.4} />
    </AbsoluteFill>
  );
};
