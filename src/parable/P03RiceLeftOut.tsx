import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {MIKA, AAJI, DEV} from '../cast';
import {Kitchen, CounterFront} from './Sets';
import {RicePot, WidePlate, Fridge, CompostBin, Microwave, WallClock, PotMacro, BowlWithToxin, Steam, RICE} from './Rice';
import {Fig, k1, Chip, TitleHint, StatCard, Sparkle, Tick, clockText} from './ParableKit';
import {WordCaption, HintLine, chunkLine} from './Caption';
import lines from '../../public/vo/p03/lines.json';
import devLines from '../../public/vo/p03-dev/lines.json';

// P03 "The Rice Left Out": stubborn-hero parable #3 (episodes/p03-rice-left-out/SCRIPT.md).
// P01/P02 shape: one shot per phrase, the camera always moving except the locked macro inside the pot.
// Frames 0–29 are a static thumbnail hold; the narration starts after it.

type N = 'N01' | 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08' | 'N09' | 'N10' | 'N11' | 'N12' | 'N13' | 'N14' | 'N15' | 'N16' | 'N17' | 'N18' | 'N19' | 'N20' | 'N21' | 'N22' | 'N23';
const IDS = Array.from({length: 23}, (_, i) => `N${String(i + 1).padStart(2, '0')}`) as N[];
type Line = {seconds: number; frames: number; mouth: number[]};
const LINES = {...(lines as Record<string, Line>), ...(devLines as Record<string, Line>)} as Record<N, Line>;
const DEV_LINES: N[] = ['N04'];
export const TEXT: Record<N, string> = {
  N01: 'Dev left a pot of rice on the counter all night.',
  N02: "And Aaji is looking at it like it's a crime scene.",
  N03: 'In this flat, Mika runs the kitchen, and her rule is simple: nothing gets thrown away.',
  N04: "Relax, Aaji. I'll just reheat it.",
  N05: 'Aaji says nothing. She tips the whole pot into the compost.',
  N06: 'Mika is not impressed.',
  N07: 'Because Aaji has a fussy habit.',
  N08: 'The minute dinner is done, she spreads the rice out thin on a wide plate, and straight into the fridge.',
  N09: 'Not later. Not in the pot. Right away.',
  N10: 'Dev calls it her rice ritual.',
  N11: "But here's what happened in Dev's pot last night.",
  N12: 'Rice can carry tiny spores that survive cooking.',
  N13: 'Left warm on the counter, they wake up and multiply.',
  N14: 'All night long.',
  N15: 'And some of them make a toxin.',
  N16: "Here's the catch. Reheating doesn't destroy it.",
  N17: "So Dev's plan never stood a chance.",
  N18: "Aaji's rice never sits out long enough for any of that.",
  N19: "Spread thin, it cools fast, and it's in the fridge well inside two hours.",
  N20: 'Next morning, she turns it into fried rice for everyone.',
  N21: 'Dev has two helpings.',
  N22: 'That night, Mika buys a second wide plate.',
  N23: "Aaji doesn't say a word. Fussy, and right. Again.",
};
export const HOLD = 30;
const BEAT_GAP: Partial<Record<N, number>> = {N01: HOLD + 4, N03: 9, N07: 9, N11: 10, N18: 9, N20: 9};
const START = {} as Record<N, number>;
let t0 = 0;
IDS.forEach((id) => {
  t0 += BEAT_GAP[id] ?? 4;
  START[id] = t0;
  t0 += LINES[id].frames;
});
export const P03_DURATION = t0 + 4;
const END = (id: N) => START[id] + LINES[id].frames;
const ph = (id: N, phrase: string) => {
  const i = TEXT[id].indexOf(phrase);
  if (i < 0) throw new Error(`phrase not found: ${phrase}`);
  return Math.round(START[id] + (i / TEXT[id].length) * LINES[id].frames);
};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ramp = (f: number, a: number, b: number, ease = true) => interpolate(f, [a, b], [0, 1], {...clamp, easing: ease ? Easing.inOut(Easing.cubic) : undefined});

// ---------------------------------------------------------------- set helpers
const TOP = 1275; // props stand on the counter here
const NightWindow: React.FC<{k: number}> = ({k}) => (
  <g opacity={k}>
    <rect x={120} y={230} width={330} height={380} rx={10} fill="#1d2a52" stroke="#1c1f1c" strokeWidth={10} />
    <circle cx={330} cy={330} r={44} fill="#f4f0d0" />
    <circle cx={350} cy={318} r={40} fill="#1d2a52" />
    {[[180, 300], [240, 450], [390, 500], [200, 540]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#f4f0d0" />)}
    <line x1={285} y1={230} x2={285} y2={610} stroke="#1c1f1c" strokeWidth={8} />
  </g>
);
// the kitchen: wall clock on the wall, optional night, characters behind the counter, props on top
const K: React.FC<{id: string; night?: number; clock?: number; children?: React.ReactNode; props?: React.ReactNode}> = ({id, night = 0, clock, children, props}) => (
  <g>
    <Kitchen variant="aaji" id={id} />
    <NightWindow k={night} />
    {clock !== undefined && <g transform="translate(400 820)"><WallClock hours={clock} r={70} /></g>}
    {children}
    <CounterFront variant="aaji" />
    {props}
    {night > 0 && <rect x={-500} y={-300} width={2080} height={2600} fill="#141c46" opacity={0.42 * night} />}
  </g>
);
const at = (x: number, el: React.ReactNode, s = 1, y = TOP) => <g transform={`translate(${x} ${y}) scale(${s})`}>{el}</g>;
const Fall: React.FC<{f: number; s0: number}> = ({f, s0}) => (
  <g>
    {Array.from({length: 14}).map((_, i) => {
      const q = ((f - s0) / 14 + i / 14) % 1;
      if (f < s0 + 4) return null;
      return <ellipse key={i} cx={560 + (i % 4) * 22 - 30} cy={1260 + q * 300} rx={20} ry={12} fill={RICE} stroke="#1c1f1c" strokeWidth={3} />;
    })}
  </g>
);

// ---------------------------------------------------------------- shots
type Cam = {x: number; y: number; z: number};
type Shot = {from: number; draw: (f: number, k: number) => React.ReactNode; cam: [Cam, Cam]; bg?: string; ui?: (f: number, k: number) => React.ReactNode};
const C = (x: number, y: number, z: number): Cam => ({x, y, z});
const nightHours = (f: number) => interpolate(f, [ph('N01', 'all night'), END('N01') + 4], [22.5, 31], clamp);

const SHOTS: Shot[] = [
  // ---- THUMBNAIL (static hold): the pot in hazard tape, Aaji's suspicious look
  {from: 0, cam: [C(570, 1040, 1.36), C(570, 1040, 1.36)], draw: () => (
    <K id="th" clock={7} props={at(400, <RicePot tape={1} />, 1.1)}>
      <Fig look={AAJI} id="tha" x={690} keys={k1('think', 'sideEye')} />
    </K>
  )},
  // ---- HOOK
  {from: HOLD, cam: [C(560, 1000, 1.05), C(540, 1040, 1.18)], draw: (f) => (
    <K id="h1" night={1} clock={22.5} props={<>{at(380, <RicePot />, 1.05)}<Steam x={380} y={TOP - 330} t={f} k={0.6} /></>}>
      <Fig look={DEV} id="h1d" x={740} keys={k1('stretch', 'tired')} g={[{at: HOLD + 10, dur: 50, kind: 'yawn'}]} seed={5} />
    </K>
  ), ui: () => <Chip text="10:30 PM" />},
  {from: ph('N01', 'all night'), cam: [C(460, 900, 1.15), C(460, 920, 1.25)], draw: (f) => {
    const h = nightHours(f);
    const night = interpolate(h, [22.5, 29, 31], [1, 0.8, 0], clamp);
    return <K id="h2" night={night} clock={h} props={at(380, <RicePot />, 1.05)} />;
  }, ui: (f) => <Chip text={clockText(nightHours(f))} />},
  {from: START.N02, cam: [C(680, 920, 2.0), C(680, 900, 2.2)], draw: (f) => (
    <K id="h3" clock={7}>
      <Fig look={AAJI} id="h3a" x={680} keys={[{at: 0, pose: 'rest', e: 'shocked'}, {at: START.N02 + 26, pose: 'think', e: 'sideEye'}]} seed={1} />
    </K>
  )},
  {from: ph('N02', 'crime scene'), cam: [C(420, 1120, 1.5), C(420, 1110, 1.7)], draw: (f) => (
    <K id="h4" clock={7} props={at(420, <RicePot tape={ramp(f, ph('N02', 'crime scene'), ph('N02', 'crime scene') + 8)} />, 1.05)} />
  )},
  // ---- STAKES: Mika's rule
  {from: START.N03, cam: [C(520, 980, 1.15), C(540, 960, 1.3)], draw: () => (
    <K id="s1" clock={7.5}>
      <Fig look={MIKA} id="s1m" x={520} keys={k1('think', 'curious')} seed={2} />
    </K>
  )},
  {from: ph('N03', 'nothing gets'), cam: [C(470, 900, 2.0), C(470, 880, 2.2)], draw: (f) => (
    <K id="s2" clock={7.5} props={<g transform="translate(590 1200) scale(0.45)"><CompostBin /><g transform="translate(0 -420)"><Tick ok={false} s={1.4} /></g></g>}>
      <Fig look={MIKA} id="s2m" x={400} keys={k1('point', 'sideEye')} g={[{at: ph('N03', 'nothing gets') + 6, dur: 20, kind: 'nod'}]} seed={2} />
    </K>
  )},
  // ---- CONFLICT
  {from: START.N04, cam: [C(500, 860, 2.2), C(500, 850, 2.45)], draw: (f) => (
    <K id="c1" clock={7.5}>
      <Fig look={DEV} id="c1d" x={500} keys={k1('shrug', 'happy')} talk={f >= START.N04 && f < END('N04') ? LINES.N04.mouth[f - START.N04] ?? 0 : 0} g={[{at: START.N04 + 26, dur: 24, kind: 'tilt'}]} seed={5} />
    </K>
  )},
  {from: START.N05, cam: [C(560, 860, 2.2), C(560, 850, 2.4)], draw: () => (
    <K id="c2" clock={7.5}>
      <Fig look={AAJI} id="c2a" x={560} keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: START.N05 + 20, e: 'sideEye'}]} seed={1} />
    </K>
  )},
  {from: ph('N05', 'She tips'), cam: [C(560, 1330, 1.35), C(560, 1350, 1.48)], draw: (f) => {
    const s0 = ph('N05', 'She tips');
    const tip = ramp(f, s0, s0 + 12);
    return (
      <K id="c3" clock={7.5} props={<>
        <g transform="translate(560 1700)"><CompostBin lid={1} /></g>
        {f > s0 + 6 && <Fall f={f} s0={s0} />}
        <g transform={`translate(${700 - 60 * tip} ${1240 - 40 * tip}) rotate(${-115 * tip}) scale(0.8)`}><RicePot /></g>
      </>} />
    );
  }},
  {from: START.N06, cam: [C(520, 860, 2.2), C(520, 850, 2.4)], draw: () => (
    <K id="c4" clock={7.5}>
      <Fig look={MIKA} id="c4m" x={520} keys={k1('shrug', 'shocked')} g={[{at: START.N06 + 4, dur: 30, kind: 'shake'}]} seed={2} />
    </K>
  )},
  // ---- THE FUSSY HABIT
  {from: START.N07, cam: [C(560, 1000, 1.1), C(560, 1010, 1.24)], draw: () => (
    <K id="f1" clock={20.5} props={at(360, <WidePlate spread={0} />, 0.9)}>
      <Fig look={AAJI} id="f1a" x={720} keys={k1('point', 'neutral')} seed={1} />
    </K>
  ), ui: () => <Chip text="8:30 PM" />},
  {from: START.N08, cam: [C(500, 1180, 1.55), C(500, 1170, 1.68)], draw: (f) => {
    const sp = ramp(f, ph('N08', 'spreads'), ph('N08', 'wide plate') + 6);
    return <K id="f2" clock={20.5} props={<>{at(500, <WidePlate spread={sp} />, 1)}<Steam x={500} y={TOP - 60} t={f} k={1 - 0.6 * sp} w={260} /></>} />;
  }},
  {from: ph('N08', 'straight into'), cam: [C(540, 1100, 1.0), C(540, 1080, 1.08)], draw: (f) => {
    const s0 = ph('N08', 'straight into');
    const door = interpolate(f, [s0, s0 + 8, END('N08') - 2, END('N08') + 6], [0, 1, 1, 0], clamp);
    return (
      <K id="f3" clock={20.5} props={<g transform="translate(540 1780)"><Fridge door={door} plate={ramp(f, s0 + 6, s0 + 18)} /></g>} />
    );
  }},
  {from: START.N09, cam: [C(470, 1080, 1.1), C(470, 1080, 1.16)], draw: (f) => {
    const p1 = f >= ph('N09', 'Not in'), p2 = f >= ph('N09', 'Right');
    return (
      <K id="f4" clock={20.5} props={<>
        <g transform="translate(240 1000)"><WallClock hours={23} r={80} /><g transform="translate(70 -70)"><Tick ok={false} s={0.8} /></g></g>
        {p1 && <g>{at(470, <RicePot lid />, 0.7)}<g transform="translate(570 900)"><Tick ok={false} s={0.8} /></g></g>}
        {p2 && <g>{at(710, <WidePlate spread={1} />, 0.5)}<g transform="translate(780 1150)"><Tick ok s={0.9} /></g></g>}
      </>} />
    );
  }},
  {from: START.N10, cam: [C(540, 1000, 1.1), C(560, 990, 1.22)], draw: (f) => (
    <K id="f5" clock={21} props={at(540, <WidePlate spread={1} />, 0.6)}>
      <Fig look={DEV} id="f5d" x={300} s={1.1} keys={k1('shrug', 'happy')} g={[{at: START.N10, dur: 26, kind: 'bounce'}, {at: START.N10 + 28, dur: 26, kind: 'bounce'}]} seed={5} />
      <Fig look={MIKA} id="f5m" x={760} s={1.1} keys={k1('rest', 'curious')} seed={2} />
    </K>
  )},
  // ---- TURN: into Dev's pot, last night
  {from: START.N11, cam: [C(470, 1060, 1.1), C(390, 1000, 2.6)], draw: (f) => (
    <K id="t1" night={1} clock={23} props={at(390, <RicePot />, 1.05)} />
  )},
  // ---- SIGNATURE: locked macro inside the pot
  {from: START.N12, bg: '#3a2a1e', cam: [C(540, 960, 1), C(540, 960, 1)], draw: (f) => <PotMacro t={f} heat={1 - ramp(f, ph('N12', 'survive') - 6, END('N12') + 2)} />},
  {from: START.N13, bg: '#3a2a1e', cam: [C(540, 960, 1), C(540, 960, 1)], draw: (f) => {
    const awake = ramp(f, ph('N13', 'wake'), ph('N13', 'wake') + 12);
    const g = interpolate(f, [ph('N13', 'multiply'), END('N14') + 2], [0, 8.4], clamp);
    return <PotMacro t={f} awake={awake} n={awake > 0.5 ? Math.pow(2, g) * Math.min(1, awake * 2 - 1) * 1 : 0} />;
  }, ui: (f) => <>
    <Chip text={clockText(interpolate(f, [START.N13, END('N14') + 2], [22.5, 31], clamp))} />
    <StatCard from={ph('N13', 'multiply')} big="20 min" label="to double" small="Bacteria in food can double in as little as 20 minutes between 4 °C and 60 °C (40–140 °F)." source="Source: USDA Food Safety and Inspection Service" />
  </>},
  {from: START.N15, bg: '#3a2a1e', cam: [C(540, 960, 1), C(540, 960, 1.05)], draw: (f) => <PotMacro t={f} awake={1} n={340} toxin={ramp(f, START.N15 + 4, END('N15'))} />},
  // ---- REVEAL: reheating doesn't fix it
  {from: START.N16, cam: [C(540, 1100, 1.4), C(540, 1110, 1.5)], draw: (f) => (
    <K id="v1" clock={7.5} props={at(540, <Microwave heat={1} t={f}><g transform="translate(-50 -70) scale(1.1)"><BowlWithToxin t={f} /></g></Microwave>, 1.3)} />
  ), ui: () => <StatCard from={ph('N16', 'Reheating')} big="Reheating won't destroy it" bigSize={92} small="The vomiting toxin of Bacillus cereus is heat-stable." source="Sources: US FDA Bad Bug Book · Food Standards Australia New Zealand" />},
  {from: START.N17, cam: [C(520, 880, 2.1), C(520, 870, 2.3)], draw: () => (
    <K id="v2" clock={7.5}>
      <Fig look={DEV} id="v2d" x={520} keys={k1('shrug', 'guilty')} g={[{at: START.N17 + 6, dur: 26, kind: 'tilt'}]} seed={5} />
    </K>
  )},
  // ---- THE FIX, SHOWN
  {from: START.N18, cam: [C(560, 1040, 1.15), C(560, 1060, 1.3)], draw: (f) => {
    const sp = ramp(f, START.N18 + 6, START.N18 + 40);
    return (
      <K id="x1" clock={20.4} props={<>{at(400, <WidePlate spread={sp} />, 0.95)}<Steam x={400} y={TOP - 60} t={f} k={1 - 0.5 * sp} w={240} /></>}>
        <Fig look={AAJI} id="x1a" x={760} keys={k1('point', 'neutral')} seed={1} />
      </K>
    );
  }, ui: () => <Chip text="8:25 PM" />},
  {from: START.N19, cam: [C(520, 1160, 1.3), C(520, 1150, 1.4)], draw: (f) => {
    const cool = ramp(f, START.N19 + 6, ph('N19', 'and it'));
    return (
      <K id="x2" clock={20.6} props={<>
        {at(330, <RicePot />, 0.85)}<Steam x={330} y={TOP - 260} t={f} k={1} w={180} />
        {at(700, <WidePlate spread={1} />, 0.6)}<Steam x={700} y={TOP - 50} t={f + 11} k={1 - cool} w={220} />
        <g transform="translate(700 1080)" opacity={cool}><Tick ok s={0.9} /></g>
      </>} />
    );
  }},
  {from: ph('N19', 'in the fridge'), cam: [C(540, 1060, 1.0), C(540, 1050, 1.06)], draw: (f) => {
    const s0 = ph('N19', 'in the fridge');
    const door = interpolate(f, [s0, s0 + 8, s0 + 30, s0 + 38], [0, 1, 1, 0], clamp);
    return <K id="x3" clock={20.75} props={<g transform="translate(540 1780)"><Fridge door={door} plate={ramp(f, s0 + 6, s0 + 20)} /></g>} />;
  }, ui: () => <StatCard from={ph('N19', 'two hours') - 6} big="2 hours" label="into the fridge" small="1 hour if it's above 32 °C (90 °F). Shallow containers cool faster." source="Source: USDA Food Safety and Inspection Service" />},
  // ---- PAYOFF + WARM CLOSER
  {from: START.N20, cam: [C(560, 1020, 1.15), C(560, 1040, 1.3)], draw: (f) => (
    <K id="z1" clock={8} props={<>{at(380, <WidePlate spread={1} fried />, 0.95)}<Steam x={380} y={TOP - 60} t={f} k={0.8} w={240} /></>}>
      <Fig look={AAJI} id="z1a" x={760} keys={k1('rest', 'happy')} seed={1} />
    </K>
  ), ui: () => <Chip text="8:00 AM" />},
  {from: START.N21, cam: [C(540, 1000, 1.45), C(540, 990, 1.6)], draw: (f) => (
    <K id="z2" clock={8.2} props={<>{at(420, <WidePlate spread={1} fried />, 0.7)}{at(660, <WidePlate spread={1} fried />, 0.7, TOP + 10)}</>}>
      <Fig look={DEV} id="z2d" x={540} keys={k1('shrug', 'happy')} g={[{at: START.N21, dur: 30, kind: 'bounce'}]} seed={5} />
    </K>
  )},
  {from: START.N22, cam: [C(540, 1000, 1.3), C(550, 990, 1.45)], draw: (f) => (
    <K id="z3" night={0.6} clock={21} props={<>{at(400, <WidePlate spread={1} rice={false} />, 0.85)}{at(700, <WidePlate spread={1} rice={false} />, 0.85)}<Sparkle x={760} y={1190} t={f} i={1} /><Sparkle x={330} y={1180} t={f} i={3} s={0.7} /></>}>
      <Fig look={MIKA} id="z3m" x={550} keys={k1('point', 'happy')} g={[{at: START.N22 + 10, dur: 22, kind: 'nod'}]} seed={2} />
    </K>
  )},
  {from: START.N23, cam: [C(560, 860, 2.15), C(560, 850, 2.4)], draw: () => (
    <K id="z4" clock={21.2}>
      <Fig look={AAJI} id="z4a" x={560} keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: ph('N23', 'Fussy'), e: 'happy'}]} g={[{at: ph('N23', 'Again') - 4, dur: 22, kind: 'nod'}]} seed={1} />
    </K>
  )},
];

const MUSIC: string | null = null; // 'The Trapezist' (YouTube Audio Library) at 0.12 once its file is in public/music/

const Frame: React.FC = () => {
  const f = useCurrentFrame();
  const si = SHOTS.reduce((acc, s, i) => (f >= s.from ? i : acc), 0);
  const shot = SHOTS[si];
  const end = SHOTS[si + 1]?.from ?? P03_DURATION;
  const k = Math.min(1, (f - shot.from) / Math.max(1, end - shot.from));
  const e = Easing.inOut(Easing.cubic)(k);
  const [a, b] = shot.cam;
  const cx = a.x + (b.x - a.x) * e, cy = a.y + (b.y - a.y) * e, z = a.z + (b.z - a.z) * e;
  const chunks = IDS.flatMap((id) => chunkLine(TEXT[id], START[id], LINES[id].frames));
  const cap = chunks.find((c) => f >= c.from && f < c.to + 3);
  const fade = (x: number, y: number) => interpolate(f, [x, x + 8, y - 8, y], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: shot.bg ?? '#e9c79a'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(f, k)}</g>
      </svg>
      <AbsoluteFill style={{background: 'rgba(12,16,40,0.12)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)'}} />
      {shot.ui?.(f, k)}
      {cap && <WordCaption text={cap.text} />}
      {f < START.N02 && <TitleHint text="Rice left out overnight?" opacity={f < HOLD ? 1 : interpolate(f, [START.N02 - 8, START.N02], [1, 0], clamp)} />}
      <HintLine text="Spores survive cooking" opacity={fade(START.N12 + 4, END('N12') + 4)} />
    </AbsoluteFill>
  );
};

export const P03RiceLeftOut: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {f < HOLD ? <Freeze frame={0}><Frame /></Freeze> : <Frame />}
      {MUSIC && <Audio src={staticFile(MUSIC)} volume={0.12} />}
      {IDS.map((id) => (
        <Sequence key={id} from={START[id]} layout="none"><Audio src={staticFile(`vo/${DEV_LINES.includes(id) ? 'p03-dev' : 'p03'}/${id}.wav`)} /></Sequence>
      ))}
      {SHOTS.slice(2).map((s, i) => (
        <Sequence key={'c' + i} from={s.from} layout="none"><Audio src={staticFile('sfx/click.wav')} volume={0.2} /></Sequence>
      ))}
      <Sequence from={ph('N02', 'crime scene')} layout="none"><Audio src={staticFile('sfx/swish.wav')} volume={0.6} /></Sequence>
      <Sequence from={ph('N05', 'She tips') + 6} layout="none"><Audio src={staticFile('sfx/whoosh.wav')} volume={0.6} /></Sequence>
      <Sequence from={ph('N08', 'straight into') + 18} layout="none"><Audio src={staticFile('sfx/clack.wav')} volume={0.6} /></Sequence>
      <Sequence from={ph('N13', 'multiply')} durationInFrames={END('N14') + 4 - ph('N13', 'multiply')} layout="none"><Audio src={staticFile('sfx/ticks.wav')} volume={0.5} /></Sequence>
      <Sequence from={START.N16} durationInFrames={START.N17 - START.N16} layout="none"><Audio src={staticFile('sfx/buzz.wav')} loop volume={0.25} /></Sequence>
      <Sequence from={ph('N16', 'Reheating')} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={ph('N19', 'two hours') - 6} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={START.N21} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
