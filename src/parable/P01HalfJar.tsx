import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Person, INK, Look, Pose, Expression} from '../kit/Person';
import {MIKA, AAJI, DEV, NEIGHBOUR_A, NEIGHBOUR_B} from '../cast';
import {Kitchen, CounterFront, Street, ColdStore} from './Sets';
import {Jar} from './Jar';
import {WordCaption, HintLine, chunkLine} from './Caption';
import {GapBracket} from './StyleP01';
import lines from '../../public/vo/p01/lines.json';

// P01 "The Half-Jar Lady" — stubborn-hero physics parable (episodes/p01-freezer-jars/SCRIPT.md).
// ~30 shots, one per phrase; the camera always moves except in the signature macro (shot "sig").

type N = 'N01' | 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08' | 'N09' | 'N10' | 'N11' | 'N12' | 'N13' | 'N14' | 'N15' | 'N16' | 'N17' | 'N18' | 'N19' | 'N20' | 'N21' | 'N22';
const IDS: N[] = ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09', 'N10', 'N11', 'N12', 'N13', 'N14', 'N15', 'N16', 'N17', 'N18', 'N19', 'N20', 'N21', 'N22'];
const LINES = lines as Record<N, {seconds: number; frames: number; mouth: number[]}>;
const TEXT: Record<N, string> = {
  N01: 'She left two centimetres empty at the top of every single jar.',
  N02: "You see, two kitchens are racing to freeze a whole village's mango harvest before the heatwave rots it.",
  N03: 'And whoever fits the most into the cold store gets the festival order.',
  N04: 'Aaji is the oldest cook on the street.',
  N05: 'And when Mika sees an empty gap in every jar, her face goes red.',
  N06: "You're wasting my freezer!",
  N07: "But Aaji won't fill a single one.",
  N08: "Dev's kitchen fills their jars right to the brim, perfectly full, and fits ten more on every shelf.",
  N09: "Their shelves look packed and proud, while Aaji's jars look half empty.",
  N10: 'The whole street starts calling her the half-jar lady,',
  N11: 'and every order goes to Dev.',
  N12: 'Then the cold store drops below zero, and something weird happens.',
  N13: "Aaji's gaps start shrinking.",
  N14: "At ten o'clock, you can fit a finger in them.",
  N15: 'By midnight, barely a coin.',
  N16: 'And Mika is thrilled.',
  N17: 'See? Even your jars know you were wrong.',
  N18: "Meanwhile, in Dev's perfect jars,",
  N19: 'the mango has started creaking in the cold, pushing against the lids like it wants to get out.',
  N20: 'At the coldest hour of the night,',
  N21: 'the ice finally runs out of room.',
  N22: "Lid against ice, and one by one, Dev's perfect jars crack wide open, right as the festival buyer opens the door.",
};
// line starts: a short breath between lines, a slightly longer one at each beat change
const BEAT_GAP: Partial<Record<N, number>> = {N04: 9, N08: 9, N12: 10, N16: 8, N18: 10};
const START = {} as Record<N, number>;
let t0 = 0;
IDS.forEach((id) => {
  t0 += BEAT_GAP[id] ?? 4;
  START[id] = t0;
  t0 += LINES[id].frames;
});
export const P01_DURATION = t0 + 2; // hard stop right after the last word
const at = (id: N, frac: number) => Math.round(START[id] + frac * LINES[id].frames);
const ph = (id: N, phrase: string) => at(id, Math.max(0, TEXT[id].indexOf(phrase)) / TEXT[id].length);

// ---------------------------------------------------------------- helpers
const MIKA_RED: Look = {...MIKA, skin: '#e2604f', skinShade: '#b9473c'};
const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
};
const P: React.FC<{look: Look; x: number; y: number; s: number; pose?: Pose; e?: Expression; id: string; talk?: number; blink?: number; arms?: any}> = ({look, x, y, s, pose = 'rest', e = 'neutral', id, talk, blink}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Person look={look} idPrefix={id} pose={pose} expression={e} talk={talk} blink={blink} />
  </g>
);
const Steam: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g transform={`translate(${x} ${y - 40 * k}) scale(${0.6 + 0.5 * k})`} opacity={k}>
    {[[0, 0, 26], [22, -18, 22], [-18, -20, 20], [6, -40, 18]].map(([dx, dy, r], i) => <circle key={i} cx={dx} cy={dy} r={r} fill="#ffffff" stroke={INK} strokeWidth={4} />)}
  </g>
);
const Chip: React.FC<{text: string; right: number; bg?: string; fg?: string}> = ({text, right, bg = '#0f1b33', fg = '#9fd3ff'}) => (
  <div style={{position: 'absolute', right, top: 170, background: bg, color: fg, fontFamily: 'InterBlack', fontSize: 52, padding: '10px 26px 6px', borderRadius: 18, border: `5px solid ${INK}`}}>{text}</div>
);
const blinkAt = (f: number) => (f % 84 >= 80 ? [0.6, 1, 1, 0.5][f % 84 - 80] : 0);
const CounterJars: React.FC<{n: number; fill: number; s?: number; x0?: number; step?: number; id: string; brackets?: boolean}> = ({n, fill, s = 0.8, x0 = 140, step = 200, id, brackets}) => (
  <g>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${x0 + i * step} 1252) scale(${s})`}>
        <Jar id={`${id}${i}`} fill={fill} />
        {brackets && <GapBracket gapTop={-286} gapBottom={-16 - 270 * fill} x={104} />}
      </g>
    ))}
  </g>
);
const Slip: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-50} y={-34} width={100} height={68} rx={6} fill="#fffaf0" stroke={INK} strokeWidth={5} />
    {[0, 1, 2].map((i) => <line key={i} x1={-34} y1={-16 + i * 16} x2={30 - i * 14} y2={-16 + i * 16} stroke={INK} strokeOpacity={0.35} strokeWidth={4} />)}
  </g>
);

// ---------------------------------------------------------------- shots
type Cam = {x: number; y: number; z: number};
type Shot = {from: number; draw: (f: number, k: number) => React.ReactNode; cam: [Cam, Cam]; shake?: number; chips?: (f: number, k: number) => React.ReactNode; bg?: string};
const C = (x: number, y: number, z: number): Cam => ({x, y, z});

const SHOTS: Shot[] = [
  // ---- HOOK: the strange action + a number
  {from: 0, cam: [C(540, 1000, 1.0), C(520, 975, 1.1)], draw: (f) => (
    <g>
      <Kitchen variant="aaji" id="a1" />
      <P look={AAJI} x={700} y={1520} s={1.25} pose="think" e="curious" id="p1" blink={blinkAt(f)} />
      <CounterFront variant="aaji" />
      <g transform="translate(300 1300) scale(1.35)">
        <Jar id="hj" fill={0.86} />
        <GapBracket gapTop={-286} gapBottom={-248} x={104} />
      </g>
      <rect x={218} y={778} width={164} height={68} rx={16} fill={INK} />
      <text x={300} y={830} textAnchor="middle" fontFamily="InterBlack" fontSize={58} fill="#ffd166">2 cm</text>
    </g>
  )},
  {from: ph('N01', 'every'), cam: [C(380, 1100, 1.15), C(760, 1100, 1.15)], draw: () => (
    <g><Kitchen variant="aaji" id="a2" /><CounterFront variant="aaji" /><CounterJars n={5} fill={0.86} id="cj" brackets /></g>
  )},
  // ---- STAKES
  {from: 114, cam: [C(540, 700, 1.0), C(540, 980, 1.08)], draw: (f, k) => <Street id="st1" heat={0.8 + 0.4 * k} />},
  {from: ph('N02', 'before'), cam: [C(540, 1150, 1.6), C(540, 1180, 1.9)], draw: (f, k) => (
    <g>
      <Street id="st2" heat={1.2} />
      <g transform="translate(540 1330)">
        <rect x={-260} y={-120} width={520} height={160} rx={10} fill="#a8794f" stroke={INK} strokeWidth={6} />
        {Array.from({length: 9}).map((_, i) => (
          <ellipse key={i} cx={-200 + (i % 5) * 100 + (i > 4 ? 50 : 0)} cy={i > 4 ? -150 : -110} rx={48} ry={56} fill={mixHex('#f2a23a', '#7a5a2a', k * 0.8)} stroke={INK} strokeWidth={5} />
        ))}
      </g>
    </g>
  )},
  {from: START.N03, cam: [C(540, 960, 1.0), C(540, 980, 1.18)], draw: () => <ColdStore id="cs1" shelves="empty" garland />},
  {from: 335, cam: [C(540, 1000, 1.5), C(560, 960, 1.75)], draw: () => <g><Street id="st5" heat={1.1} />{Array.from({length: 13}).map((_, i) => <circle key={i} cx={240 + i * 50} cy={820 + Math.sin((i / 12) * Math.PI) * 90} r={22} fill={i % 2 ? '#f2a23a' : '#e8735a'} stroke={INK} strokeWidth={4} />)}<g transform="scale(2.2)" transform-origin="540 1000"><Slip x={540} y={1000} r={-6} /></g></g>},
  // ---- CONFLICT
  {from: START.N04, cam: [C(860, 900, 1.5), C(880, 860, 1.8)], draw: (f) => (
    <g><Kitchen variant="aaji" id="a3" /><P look={AAJI} x={880} y={1520} s={1.25} e="neutral" id="p4" blink={blinkAt(f)} /><CounterFront variant="aaji" /></g>
  )},
  {from: START.N05, cam: [C(700, 900, 1.3), C(760, 880, 1.45)], draw: (f) => (
    <g><Kitchen variant="aaji" id="a4" /><P look={MIKA} x={760} y={1560} s={1.3} pose="think" e="curious" id="p5" blink={blinkAt(f)} /><CounterFront variant="aaji" /><CounterJars n={3} fill={0.86} id="cj5" x0={160} step={220} /></g>
  )},
  {from: ph('N05', 'her face'), cam: [C(640, 1150, 2.0), C(640, 1120, 2.3)], draw: (f, k) => {
    const r = interpolate(f, [ph('N05', 'her face'), ph('N05', 'red')], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const look = {...MIKA, skin: mixHex(MIKA.skin, MIKA_RED.skin, r), skinShade: mixHex(MIKA.skinShade, MIKA_RED.skinShade, r)};
    return (
      <g><Kitchen variant="aaji" id="a5" /><g transform="translate(640 1640)"><Person look={look} idPrefix="p6" pose="rest" expression="shocked" /><Steam x={-150} y={-560} k={r} /><Steam x={150} y={-560} k={r} /></g></g>
    );
  }},
  {from: START.N06, shake: 14, cam: [C(640, 1080, 2.3), C(640, 1060, 2.6)], draw: (f) => {
    const i = f - START.N06;
    const talk = i >= 0 && i < LINES.N06.mouth.length ? LINES.N06.mouth[i] : 0;
    return <g><Kitchen variant="aaji" id="a6" /><g transform="translate(640 1640)"><Person look={MIKA_RED} idPrefix="p7" pose="shrug" expression="shocked" talk={talk} /><Steam x={-150} y={-560} k={1} /><Steam x={150} y={-560} k={1} /></g></g>;
  }},
  {from: START.N07, cam: [C(980, 1080, 1.5), C(880, 960, 1.9)], draw: (f) => (
    <g><Kitchen variant="aaji" id="a7" /><P look={AAJI} x={880} y={1520} s={1.25} pose="rest" e="sideEye" id="p8" /><CounterFront variant="aaji" /><g transform="translate(560 1290) scale(1.1)"><Jar id="j7" fill={0.86} /></g></g>
  )},
  // ---- RIVAL WINS
  {from: START.N08, cam: [C(400, 1080, 1.0), C(500, 990, 1.35)], draw: (f) => {
    const fill = interpolate(f, [START.N08, ph('N08', 'perfectly')], [0.55, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return <g><Kitchen variant="dev" id="d1" /><P look={DEV} x={580} y={1560} s={1.3} pose="rest" e="happy" id="p9" /><CounterFront variant="dev" /><g transform="translate(300 1300) scale(1.3)"><Jar id="j8" fill={fill} /></g></g>;
  }},
  {from: ph('N08', 'fits ten'), cam: [C(620, 760, 1.25), C(900, 760, 1.25)], draw: () => <g><Kitchen variant="dev" id="d2" jars={8} /></g>},
  {from: START.N09 - 8, cam: [C(1000, 1000, 1.2), C(560, 1000, 1.2)], draw: () => <ColdStore id="cs2" shelves="split" tags dark={0.4} />},
  {from: ph('N09', 'while'), cam: [C(400, 1000, 1.6), C(160, 1000, 1.6)], draw: () => <ColdStore id="cs3" shelves="split" tags dark={0.4} />},
  {from: START.N10, cam: [C(460, 1000, 1.05), C(540, 1000, 1.15)], draw: (f) => (
    <g>
      <Street id="st3" />
      <P look={NEIGHBOUR_A} x={300} y={1500} s={0.9} pose="shrug" e="happy" id="n1" />
      <P look={NEIGHBOUR_B} x={500} y={1520} s={0.95} pose="wave" e="happy" id="n2" />
      <P look={DEV} x={700} y={1480} s={0.85} pose="rest" e="sideEye" id="n3" />
    </g>
  )},
  {from: START.N11, cam: [C(700, 980, 1.2), C(860, 1000, 1.45)], draw: (f, k) => (
    <g>
      <Street id="st4" />
      <P look={DEV} x={850} y={1500} s={0.9} pose="wave" e="happy" id="n4" />
      {[0, 1, 2, 3].map((i) => {
        const q = Math.min(1, Math.max(0, k * 1.6 - i * 0.18));
        return <Slip key={i} x={100 + 720 * q} y={900 - 260 * Math.sin(Math.PI * q) + i * 40} r={-20 + 300 * q} />;
      })}
    </g>
  )},
  // ---- TURN
  {from: START.N12, cam: [C(540, 960, 1.0), C(540, 960, 1.12)], draw: (f, k) => <ColdStore id="cs4" shelves="split" freeze={0.1 * k} dark={0.15 + 0.1 * k} />,
    chips: (f) => <Chip text={`${Math.round(interpolate(f, [START.N12, START.N13], [4, -2], {extrapolateRight: 'clamp'}))} °C`} right={64} />},
  {from: START.N13, cam: [C(300, 860, 2.0), C(300, 840, 2.3)], draw: (f, k) => <ColdStore id="cs5" shelves="split" freeze={0.15 + 0.15 * k} dark={0.2} />,
    chips: () => <Chip text="−4 °C" right={64} />},
  // signature: locked macro (no camera move), the gap closes as the pulp freezes and swells
  {from: START.N14, cam: [C(540, 960, 1), C(540, 960, 1)], bg: 'linear-gradient(180deg, #3b5f93 0%, #7fa9d6 100%)', draw: (f) => {
    const fr = interpolate(f, [START.N14, START.N15 + LINES.N15.frames], [0.25, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
    return (
      <g transform="translate(540 1450) scale(3.2)">
        <Jar id="sig" fill={0.86} freeze={fr} falseColour frost={fr * 0.7} />
        <GapBracket gapTop={-286} gapBottom={-248 - 0.09 * fr * 232} x={104} />
      </g>
    );
  }, chips: (f) => {
    const k = interpolate(f, [START.N14, START.N15 + LINES.N15.frames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const mins = Math.round(k * 120);
    const h = 10 + Math.floor(mins / 60);
    const clock = h >= 12 ? `12:${String(mins - 120 >= 0 ? 0 : 0).padStart(2, '0')} AM` : `${h}:${String(mins % 60).padStart(2, '0')} PM`;
    return <><Chip text={`${Math.round(-8 - 10 * k)} °C`} right={64} /><Chip text={clock} right={400} bg="#1e2140" fg="#a9c8ff" /></>;
  }},
  // ---- VINDICATION (Mika misreads it)
  {from: START.N16, cam: [C(540, 1000, 1.9), C(540, 980, 2.15)], bg: '#8fbfe0', draw: (f) => (
    <g><ColdStore id="cs6" shelves="empty" freeze={0.5} /><P look={MIKA} x={540} y={1560} s={1.3} pose="wave" e="happy" id="p16" /></g>
  )},
  {from: START.N17, cam: [C(540, 1000, 1.3), C(600, 1000, 1.4)], draw: (f) => (
    <g><ColdStore id="cs7" shelves="empty" freeze={0.5} /><P look={MIKA} x={360} y={1560} s={1.2} pose="shrug" e="curious" id="p17" /><P look={AAJI} x={780} y={1560} s={1.15} pose="rest" e="neutral" id="p17b" blink={blinkAt(f)} /></g>
  )},
  // ---- PAYOFF
  {from: START.N18, cam: [C(820, 900, 1.3), C(880, 880, 1.6)], draw: (f, k) => <ColdStore id="cs8" shelves="dev" freeze={0.7} dark={0.3} />, chips: () => <Chip text="−14 °C" right={64} />},
  {from: START.N19, cam: [C(540, 1000, 1), C(540, 980, 1.08)], bg: 'linear-gradient(180deg, #355784 0%, #7099c8 100%)', draw: (f, k) => {
    const sh = Math.sin(f * 1.7) * 3 * k;
    return <g transform={`translate(${540 + sh} 1450) scale(3.0)`}><Jar id="dj1" fill={1} freeze={0.6 + 0.3 * k} frost={0.6} crack={0.3 * k} /></g>;
  }},
  {from: ph('N19', 'pushing'), cam: [C(200, 900, 1.7), C(520, 900, 1.7)], draw: (f, k) => <ColdStore id="cs9" shelves="dev" freeze={0.9} devCrack={0.3 + 0.2 * k} dark={0.1} />},
  {from: START.N20, cam: [C(540, 960, 1.05), C(540, 960, 1.15)], draw: () => <ColdStore id="cs10" shelves="split" freeze={1} dark={0.25} />,
    chips: () => <><Chip text="−18 °C" right={64} /><Chip text="3:00 AM" right={400} bg="#1e2140" fg="#a9c8ff" /></>},
  {from: START.N21, cam: [C(540, 1000, 1), C(540, 990, 1.1)], bg: 'linear-gradient(180deg, #355784 0%, #7099c8 100%)', draw: (f, k) => (
    <g transform={`translate(${540 + Math.sin(f * 2.1) * 4} 1450) scale(3.0)`}><Jar id="dj2" fill={1} freeze={1} frost={0.7} crack={0.5 + 0.5 * k} /></g>
  )},
  {from: START.N22, cam: [C(540, 1000, 1), C(540, 980, 1.12)], bg: 'linear-gradient(180deg, #355784 0%, #7099c8 100%)', draw: (f, k) => (
    <g transform="translate(540 1450) scale(3.0)"><Jar id="dj3" fill={1} freeze={1} frost={0.7} crack={1} burst={Math.min(1, k * 1.4)} /></g>
  )},
  {from: ph('N22', 'one by one'), cam: [C(160, 1000, 1.5), C(560, 1000, 1.5)], draw: (f, k) => {
    const b = Array.from({length: 7}).map((_, i) => Math.min(1, Math.max(0, k * 2.2 - i * 0.18)));
    return <ColdStore id="cs11" shelves="dev" freeze={1} devCrack={1} devBurst={b} dark={0.05} />;
  }},
  {from: ph('N22', 'right as'), cam: [C(700, 960, 1.15), C(780, 960, 1.3)], draw: (f, k) => (
    <g>
      <ColdStore id="cs12" shelves="dev" freeze={1} devCrack={1} devBurst={[1, 1, 1, 1, 1, 1, 1]} door={Math.min(1, k * 1.5)} dark={0.2 * (1 - k)} />
      {k > 0.2 && <g opacity={Math.min(1, (k - 0.2) * 8)}><P look={NEIGHBOUR_B} x={860} y={1680} s={1.15} pose="shrug" e="shocked" id="buyer" /></g>}
    </g>
  )},
];

export const P01HalfJar: React.FC = () => {
  const f = useCurrentFrame();
  const si = SHOTS.reduce((acc, s, i) => (f >= s.from ? i : acc), 0);
  const shot = SHOTS[si];
  const end = SHOTS[si + 1]?.from ?? P01_DURATION;
  const k = Math.min(1, (f - shot.from) / Math.max(1, end - shot.from));
  const e = Easing.inOut(Easing.cubic)(k);
  const [a, b] = shot.cam;
  const cx = a.x + (b.x - a.x) * e;
  const cy = a.y + (b.y - a.y) * e;
  const z = a.z + (b.z - a.z) * e;
  const sx = shot.shake ? Math.sin(f * 2.9) * shot.shake * (1 - k) : 0;
  const sy = shot.shake ? Math.cos(f * 3.7) * shot.shake * 0.6 * (1 - k) : 0;
  // captions
  const chunks = IDS.flatMap((id) => chunkLine(TEXT[id], START[id], LINES[id].frames));
  const cap = chunks.find((c) => f >= c.from && f < c.to + 3);
  // hints: the question during N01 (hook), the answer during the locked macro (N14–N15); each fades with its beat
  const fade = (a: number, b: number) => interpolate(f, [a, a + 8, b - 8, b], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const hints = [
    {text: 'Why leave the gap?', o: fade(START.N01 + 16, START.N01 + LINES.N01.frames + 6)},
    {text: 'Ice needs 9% more room', o: fade(START.N14 + 4, START.N16)},
  ];
  return (
    <AbsoluteFill style={{background: shot.bg ?? '#e9c79a'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${540 + sx} ${960 + sy}) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(f, k)}</g>
      </svg>
      <AbsoluteFill style={{background: 'rgba(12,16,40,0.16)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)'}} />
      {shot.chips?.(f, k)}
      {cap && <WordCaption text={cap.text} />}
      {hints.map((h) => h.o > 0 && <HintLine key={h.text} text={h.text} opacity={h.o} />)}
      {/* sound */}
      <Audio src={staticFile('music/p01-bed.wav')} volume={0.13} />
      {IDS.map((id) => (
        <Sequence key={id} from={START[id]} layout="none"><Audio src={staticFile(`vo/p01/${id}.wav`)} /></Sequence>
      ))}
      {SHOTS.slice(1).map((s, i) => (
        <Sequence key={'c' + i} from={s.from} layout="none"><Audio src={staticFile('sfx/click.wav')} volume={0.25} /></Sequence>
      ))}
      <Sequence from={START.N06} layout="none"><Audio src={staticFile('sfx/thud.wav')} volume={0.7} /></Sequence>
      <Sequence from={START.N12} layout="none"><Audio src={staticFile('sfx/clack.wav')} volume={0.8} /></Sequence>
      <Sequence from={START.N19} layout="none"><Audio src={staticFile('sfx/creak.wav')} volume={0.8} /></Sequence>
      <Sequence from={START.N21} layout="none"><Audio src={staticFile('sfx/creak.wav')} volume={0.9} /></Sequence>
      <Sequence from={START.N22} layout="none"><Audio src={staticFile('sfx/crack.wav')} /></Sequence>
      {[0, 1, 2, 3, 4].map((i) => (
        <Sequence key={'k' + i} from={ph('N22', 'one by one') + 6 + i * 7} layout="none"><Audio src={staticFile('sfx/crack.wav')} volume={0.8} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
