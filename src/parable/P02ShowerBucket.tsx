import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {INK, Look} from '../kit/Person';
import {MIKA, AAJI, DEV} from '../cast';
import {RigFigure, Key, Gesture, talkFrom} from '../kinetic/RigActor';
import {Bathroom, Bucket, Hall, Balcony, Cutaway, DrainSwirl, Stream, Mug, Mop, Toilet, Tick, Glass, Plant, FLOOR, HEAD, DRAIN, WATER} from './Bath';
import {WordCaption, HintLine, chunkLine} from './Caption';
import lines from '../../public/vo/p02/lines.json';
import devLines from '../../public/vo/p02-dev/lines.json';

// P02 "The Shower Bucket": stubborn-hero parable #2 (episodes/p02-shower-bucket/SCRIPT.md).
// Same shape as P01: one shot per phrase, the camera always moving except in the signature cutaway.
// Frames 0–29 are a static thumbnail hold; the narration starts after it.

type N = 'N01' | 'N02' | 'N03' | 'N04' | 'N05' | 'N06' | 'N07' | 'N08' | 'N09' | 'N10' | 'N11' | 'N12' | 'N13' | 'N14' | 'N15' | 'N16' | 'N17' | 'N18' | 'N19' | 'N20' | 'N21';
const IDS: N[] = ['N01', 'N02', 'N03', 'N04', 'N05', 'N06', 'N07', 'N08', 'N09', 'N10', 'N11', 'N12', 'N13', 'N14', 'N15', 'N16', 'N17', 'N18', 'N19', 'N20', 'N21'];
type Line = {seconds: number; frames: number; mouth: number[]};
const LINES = {...(lines as Record<string, Line>), ...(devLines as Record<string, Line>)} as Record<N, Line>;
const DEV_LINES: N[] = ['N05'];
export const TEXT: Record<N, string> = {
  N01: 'Every morning, Aaji puts a bucket in the shower before she turns it on.',
  N02: 'Not beside it. Right under it.',
  N03: 'In this flat, Mika pays the water bill, and her rule is simple: not one drop wasted.',
  N04: 'So when Dev trips over the bucket, he laughs.',
  N05: 'Aaji, who keeps a bucket in a shower?',
  N06: 'Aaji says nothing. She just puts it back.',
  N07: "Dev showers his way. Turn it on, walk off, scroll his phone, and come back when it's hot.",
  N08: 'No bucket. No clutter. Even Mika likes the clear floor better.',
  N09: "And Aaji's bucket becomes the joke of the flat.",
  N10: "Then one morning, Mika hears Dev's shower running, and running, with nobody in it.",
  N11: 'Every hot shower starts cold.',
  N12: 'And while you wait, that cold water runs straight down the drain.',
  N13: 'A standard shower pours about nine litres a minute.',
  N14: 'Wait one minute, and a full bucket is gone.',
  N15: "Three people, every day. That's thousands of litres a year.",
  N16: "But not in Aaji's shower.",
  N17: 'Her bucket catches the whole wait, and it goes to the plants, the mop, and the flush.',
  N18: 'Never for drinking. Just never down the drain.',
  N19: "The next morning, there's a second bucket in the shower.",
  N20: "It's Dev's.",
  N21: "Aaji doesn't say a word. She was right. Again.",
};
export const HOLD = 30;
const BEAT_GAP: Partial<Record<N, number>> = {N01: HOLD + 4, N03: 9, N07: 9, N10: 10, N13: 6, N16: 9, N19: 10};
const START = {} as Record<N, number>;
let t0 = 0;
IDS.forEach((id) => {
  t0 += BEAT_GAP[id] ?? 4;
  START[id] = t0;
  t0 += LINES[id].frames;
});
export const P02_DURATION = t0 + 4; // hard stop right after the last word
const END = (id: N) => START[id] + LINES[id].frames;
const at = (id: N, frac: number) => Math.round(START[id] + frac * LINES[id].frames);
const ph = (id: N, phrase: string) => {
  const i = TEXT[id].indexOf(phrase);
  if (i < 0) throw new Error(`phrase not found: ${phrase}`);
  return at(id, i / TEXT[id].length);
};
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ramp = (f: number, a: number, b: number, ease = true) => interpolate(f, [a, b], [0, 1], {...clamp, easing: ease ? Easing.inOut(Easing.cubic) : undefined});

// ---------------------------------------------------------------- helpers
const TEAL = '#2a9d94';
const Fig: React.FC<{look: Look; id: string; x: number; y?: number; s?: number; keys: Key[]; g?: Gesture[]; talk?: number; seed?: number; rot?: number}> = ({look, id, x, y = 1640, s = 1.15, keys, g, talk, seed, rot = 0}) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    <RigFigure look={look} id={id} x={x} y={y} s={s} keys={keys} gestures={g} talk={talk} seed={seed} />
  </g>
);
const k1 = (pose: Key['pose'], e: Key['e']): Key[] => [{at: 0, pose, e}];
const Chip: React.FC<{text: string; right?: number; top?: number; bg?: string; fg?: string}> = ({text, right = 170, top = 170, bg = '#0f1b33', fg = '#9fd3ff'}) => (
  <div style={{position: 'absolute', right, top, background: bg, color: fg, fontFamily: 'InterBlack', fontSize: 52, padding: '10px 26px 6px', borderRadius: 18, border: `5px solid ${INK}`}}>{text}</div>
);
const Sparkle: React.FC<{x: number; y: number; t: number; i: number}> = ({x, y, t, i}) => {
  const s = 0.4 + 0.6 * Math.abs(Math.sin(t / 8 + i));
  return <path d="M 0 -40 L 10 -10 L 40 0 L 10 10 L 0 40 L -10 10 L -40 0 L -10 -10 Z" fill="#ffffff" stroke={INK} strokeWidth={4} transform={`translate(${x} ${y}) scale(${s})`} />;
};
const Bill: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={-90} y={-120} width={180} height={240} rx={10} fill="#fffaf0" stroke={INK} strokeWidth={6} />
    <path d="M 0 -90 Q 34 -44 0 -24 Q -34 -44 0 -90 Z" fill={WATER} stroke={INK} strokeWidth={5} transform="translate(0 20) scale(1.3)" />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-60} y1={30 + i * 22} x2={60 - (i % 2) * 40} y2={30 + i * 22} stroke={INK} strokeOpacity={0.35} strokeWidth={6} />)}
  </g>
);
const Drop: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <path d="M 0 -60 Q 44 0 0 30 Q -44 0 0 -60 Z" fill={WATER} stroke={INK} strokeWidth={6} transform={`translate(${x} ${y}) scale(${s})`} />
);

// big top line for the thumbnail hold and the hook
const TitleHint: React.FC<{text: string; opacity: number}> = ({text, opacity}) => (
  <div style={{position: 'absolute', left: 40, right: 150, top: 250, textAlign: 'center', fontFamily: 'InterBlack', fontSize: 96, lineHeight: 1.05, opacity}}>
    <span style={{position: 'absolute', left: 0, right: 0, color: INK, WebkitTextStroke: `20px ${INK}`, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.35))'}}>{text}</span>
    <span style={{position: 'relative', color: '#ffd166'}}>{text}</span>
  </div>
);

// dark stat card, kept inside x 70–930
const StatCard: React.FC<{from: number; big: string; label: string; small?: string; source: string; top?: number}> = ({from, big, label, small, source, top = 330}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f - from, fps: 30, config: {damping: 13, stiffness: 200}});
  if (f < from) return null;
  return (
    <div style={{position: 'absolute', left: 70, width: 860, top, background: 'rgba(16,18,42,0.94)', border: `6px solid ${INK}`, borderRadius: 40, padding: '34px 40px 30px', boxSizing: 'border-box', transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), textAlign: 'center'}}>
      <div style={{fontFamily: 'InterBlack', fontSize: 170, lineHeight: 1, color: '#ffd166', letterSpacing: -4}}>{big}</div>
      <div style={{fontFamily: 'InterBlack', fontSize: 66, lineHeight: 1.05, color: '#ffffff', marginTop: 8, textTransform: 'uppercase'}}>{label}</div>
      {small && <div style={{fontFamily: 'InterSB', fontSize: 36, lineHeight: 1.25, color: '#c9d3e8', marginTop: 16}}>{small}</div>}
      <div style={{fontFamily: 'InterSB', fontSize: 28, color: '#8f9bb8', marginTop: 16}}>{source}</div>
    </div>
  );
};

// ---------------------------------------------------------------- shots
type Cam = {x: number; y: number; z: number};
type Shot = {from: number; draw: (f: number, k: number) => React.ReactNode; cam: [Cam, Cam]; bg?: string; ui?: (f: number, k: number) => React.ReactNode; wet?: boolean};
const C = (x: number, y: number, z: number): Cam => ({x, y, z});
const BX = HEAD.x; // bucket under the shower
const BY = DRAIN.y + 20;
const SURF = BY - 236; // water surface in the bucket

const SHOTS: Shot[] = [
  // ---- THUMBNAIL (static hold): the bucket under the running shower, Aaji's knowing look
  {from: 0, wet: true, cam: [C(600, 1070, 1.0), C(600, 1070, 1.0)], draw: (f) => (
    <Bathroom id="th" t={f} water={1} yEnd={SURF}>
      <g transform={`translate(${BX} ${BY})`}><Bucket fill={0.55} t={f} /></g>
      <Fig look={AAJI} id="tha" x={800} keys={k1('point', 'sideEye')} />
    </Bathroom>
  )},
  // ---- HOOK
  {from: HOLD, cam: [C(560, 1040, 1.0), C(580, 1080, 1.15)], draw: (f) => {
    const slide = ramp(f, START.N01 + 6, START.N01 + 22);
    return (
      <Bathroom id="h1" t={f}>
        <g transform={`translate(${780 - (780 - BX) * slide} ${BY - 30 * Math.sin(Math.PI * slide)})`}><Bucket fill={0} t={f} /></g>
        <Fig look={AAJI} id="h1a" x={820} keys={[{at: 0, pose: 'point', e: 'neutral'}, {at: START.N01 + 26, pose: 'rest', e: 'sideEye'}]} />
      </Bathroom>
    );
  }},
  {from: ph('N01', 'turns it on'), wet: true, cam: [C(720, 1000, 2.0), C(660, 1060, 1.7)], draw: (f) => {
    const s0 = ph('N01', 'turns it on');
    const tap = ramp(f, s0 + 2, s0 + 10);
    return (
      <Bathroom id="h2" t={f} tap={tap} water={ramp(f, s0 + 8, s0 + 20, false)} yEnd={SURF}>
        <g transform={`translate(${BX} ${BY})`}><Bucket fill={0.1 * ramp(f, s0 + 18, s0 + 60)} t={f} /></g>
      </Bathroom>
    );
  }},
  {from: START.N02, wet: true, cam: [C(470, 1280, 1.22), C(480, 1300, 1.34)], draw: (f) => {
    const under = f >= ph('N02', 'Right');
    return (
      <Bathroom id="h3" t={f} tap={1} water={1} yEnd={under ? SURF : DRAIN.y - 10} swirl={under ? 0 : 1}>
        {!under && <g transform={`translate(${BX - 250} ${BY})`} opacity={0.9}><Bucket fill={0} t={f} /><g transform="translate(0 -420)"><Tick ok={false} s={1.3} /></g></g>}
        {under && <g transform={`translate(${BX} ${BY})`}><Bucket fill={0.25} t={f} /><g transform="translate(-230 -300)"><Tick ok s={1.3} /></g></g>}
      </Bathroom>
    );
  }},
  // ---- STAKES: Mika and her rule
  {from: START.N03, cam: [C(450, 1000, 1.15), C(480, 990, 1.3)], draw: (f) => (
    <g>
      <Hall id="s1" t={f} />
      <Fig look={MIKA} id="s1m" x={330} keys={k1('think', 'curious')} seed={2} />
      <Bill x={640} y={900 + 10 * Math.sin(f / 10)} r={8} />
    </g>
  )},
  {from: ph('N03', 'not one drop'), cam: [C(420, 920, 2.0), C(420, 900, 2.25)], draw: (f) => (
    <g>
      <Hall id="s2" t={f} />
      <Fig look={MIKA} id="s2m" x={420} s={1.2} keys={k1('point', 'sideEye')} g={[{at: ph('N03', 'not one drop') + 4, dur: 18, kind: 'nod'}]} seed={2} />
      <Drop x={590} y={640 + 12 * Math.sin(f / 7)} s={1.1} />
    </g>
  )},
  // ---- CONFLICT: Dev trips over the bucket
  {from: START.N04, cam: [C(440, 1080, 1.15), C(480, 1090, 1.3)], draw: (f) => {
    const tr = ph('N04', 'trips');
    const walk = ramp(f, START.N04, tr, false);
    const x = -120 + 460 * walk;
    const trip = interpolate(f, [tr, tr + 5, tr + 12, tr + 18], [0, 16, -6, 0], clamp);
    const rock = interpolate(f, [tr, tr + 4, tr + 9, tr + 14, tr + 18], [0, 9, -6, 3, 0], clamp);
    const laugh = f >= ph('N04', 'he laughs');
    return (
      <Bathroom id="c1" t={f}>
        <g transform={`translate(${BX} ${BY})`}><Bucket fill={0} t={f} tilt={rock} /></g>
        <Fig look={DEV} id="c1d" x={x} y={1640 - (walk < 1 ? Math.abs(Math.sin(f / 3)) * 14 : 0)} rot={trip} keys={laugh ? k1('shrug', 'happy') : k1('rest', f >= tr ? 'shocked' : 'neutral')} g={[{at: ph('N04', 'he laughs'), dur: 24, kind: 'bounce'}]} seed={5} />
      </Bathroom>
    );
  }},
  {from: START.N05, cam: [C(480, 880, 2.2), C(480, 870, 2.45)], draw: (f) => (
    <Bathroom id="c2" t={f}>
      <Fig look={DEV} id="c2d" x={480} s={1.2} keys={k1('shrug', 'happy')} talk={talkFrom(f, START.N05, LINES.N05.mouth)} g={[{at: START.N05 + 30, dur: 24, kind: 'tilt'}]} seed={5} />
    </Bathroom>
  )},
  {from: START.N06, cam: [C(560, 880, 2.2), C(560, 870, 2.45)], draw: (f) => (
    <Bathroom id="c3" t={f}>
      <Fig look={AAJI} id="c3a" x={560} s={1.2} keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: START.N06 + 20, e: 'sideEye'}]} seed={1} />
    </Bathroom>
  )},
  {from: ph('N06', 'She just'), cam: [C(580, 1150, 1.25), C(580, 1160, 1.4)], draw: (f) => {
    const s0 = ph('N06', 'She just');
    const slide = ramp(f, s0 + 2, s0 + 16);
    return (
      <Bathroom id="c4" t={f}>
        <g transform={`translate(${BX - 230 + 230 * slide} ${BY})`}><Bucket fill={0} t={f} /></g>
        <Fig look={AAJI} id="c4a" x={810} keys={k1('point', 'sideEye')} seed={1} />
      </Bathroom>
    );
  }},
  // ---- RIVAL'S WAY: on, walk off, phone, back when it's hot
  {from: START.N07, wet: true, cam: [C(620, 1020, 1.15), C(640, 1020, 1.3)], draw: (f) => {
    const tap = ramp(f, ph('N07', 'Turn') + 2, ph('N07', 'Turn') + 10);
    return (
      <Bathroom id="r1" t={f} tap={tap} water={ramp(f, ph('N07', 'Turn') + 8, ph('N07', 'Turn') + 18, false)} swirl={ramp(f, ph('N07', 'Turn') + 16, ph('N07', 'Turn') + 26)}>
        <Fig look={DEV} id="r1d" x={790} keys={k1('point', 'happy')} seed={5} />
      </Bathroom>
    );
  }},
  {from: ph('N07', 'walk off'), wet: true, cam: [C(560, 1100, 1.15), C(520, 1100, 1.22)], draw: (f) => {
    const w = ramp(f, ph('N07', 'walk off'), ph('N07', 'scroll'), false);
    return (
      <Bathroom id="r2" t={f} tap={1} water={1} swirl={1}>
        <Fig look={DEV} id="r2d" x={790 - 1100 * w} y={1640 - Math.abs(Math.sin(f / 3)) * 14} keys={k1('rest', 'happy')} seed={5} />
      </Bathroom>
    );
  }},
  {from: ph('N07', 'scroll'), cam: [C(430, 1000, 1.2), C(460, 980, 1.34)], draw: (f) => (
    <g>
      <Hall id="r3" t={f} door={0.15} sound={1} />
      <Fig look={DEV} id="r3d" x={280} keys={k1('phone', 'scrollZombie')} seed={5} />
    </g>
  ), ui: (f) => {
    const sec = Math.round(interpolate(f, [ph('N07', 'scroll'), ph('N07', 'come back')], [10, 70], clamp));
    return <Chip text={`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`} />;
  }},
  {from: ph('N07', 'come back'), wet: true, cam: [C(520, 1020, 1.12), C(540, 1020, 1.22)], draw: (f) => {
    const w = ramp(f, ph('N07', 'come back'), END('N07') + 6, false);
    return (
      <Bathroom id="r4" t={f} tap={1} water={1} hot={1}>
        <Fig look={DEV} id="r4d" x={-260 + 560 * w} y={1640 - (w < 1 ? Math.abs(Math.sin(f / 3)) * 14 : 0)} keys={k1('rest', 'happy')} seed={5} />
      </Bathroom>
    );
  }},
  {from: START.N08, cam: [C(540, 1520, 1.6), C(560, 1520, 1.78)], draw: (f) => (
    <Bathroom id="r5" t={f}>
      {[[380, 1580], [700, 1600], [540, 1700], [840, 1690]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={f} i={i} />)}
    </Bathroom>
  )},
  {from: ph('N08', 'Even Mika'), cam: [C(600, 1000, 1.45), C(610, 990, 1.6)], draw: (f) => (
    <Bathroom id="r6" t={f}>
      <Fig look={MIKA} id="r6m" x={600} s={1.2} keys={k1('rest', 'happy')} g={[{at: ph('N08', 'Even Mika') + 6, dur: 22, kind: 'nod'}]} seed={2} />
    </Bathroom>
  )},
  {from: START.N09, cam: [C(500, 1100, 1.08), C(530, 1080, 1.2)], draw: (f) => (
    <g>
      <Hall id="r7" t={f} />
      <Fig look={DEV} id="r7d" x={230} s={1.05} keys={k1('shrug', 'happy')} g={[{at: START.N09 + 4, dur: 30, kind: 'bounce'}, {at: START.N09 + 36, dur: 30, kind: 'bounce'}]} seed={5} />
      <Fig look={MIKA} id="r7m" x={520} s={1.05} keys={k1('rest', 'curious')} seed={2} />
      <g transform="translate(760 1620) scale(0.8)"><Bucket fill={0} t={f} /></g>
    </g>
  )},
  // ---- TURN: the shower running with nobody in it
  {from: START.N10, cam: [C(520, 1000, 1.05), C(540, 980, 1.18)], draw: (f) => (
    <g>
      <Hall id="t1" t={f} door={0.3} sound={1} />
      <Fig look={MIKA} id="t1m" x={330} keys={k1('think', 'curious')} seed={2} />
    </g>
  )},
  {from: ph('N10', 'and running'), wet: true, cam: [C(540, 1180, 1.2), C(540, 1210, 1.38)], draw: (f) => <Bathroom id="t2" t={f} tap={1} water={1} swirl={1} />},
  {from: ph('N10', 'with nobody'), wet: true, cam: [C(780, 1020, 1.3), C(330, 1020, 1.3)], draw: (f) => <Bathroom id="t3" t={f} tap={1} water={1} swirl={1} />},
  // ---- SIGNATURE: locked cutaway, the cold water in the pipe pours down the drain until the hot arrives
  {from: START.N11, wet: true, bg: '#24406a', cam: [C(540, 1000, 1), C(540, 1000, 1)], draw: (f) => <Cutaway id="sig" t={f} hot={ramp(f, START.N11 + 6, END('N12') - 4)} />,
    ui: (f) => {
      const hot = f >= END('N12') - 4;
      return <Chip text={hot ? 'HOT' : 'COLD'} bg={hot ? '#5a1d0e' : '#0f1b33'} fg={hot ? '#ffb38a' : '#9fd3ff'} />;
    }},
  // ---- REVEAL
  {from: START.N13, wet: true, cam: [C(540, 1150, 1.1), C(540, 1170, 1.2)], draw: (f) => (
    <g opacity={0.55}><Bathroom id="v1" t={f} tap={1} water={1} swirl={1} /></g>
  ), bg: '#0f1424', ui: () => <StatCard from={START.N13 + 4} big="9 litres" label="every minute" small="a standard showerhead: one full bucket" source="Source: NSW Government, Water (water-efficiency tips)" />},
  {from: START.N14, wet: true, cam: [C(540, 1300, 1.5), C(540, 1320, 1.62)], draw: (f) => {
    const g = ph('N14', 'gone');
    const fill = f < g ? ramp(f, START.N14, g) : 1 - ramp(f, g, g + 12);
    return (
      <Bathroom id="v2" t={f} tap={1} water={1} yEnd={SURF + 236 * 0.1} swirl={f >= g ? 1 : 0.4}>
        <g transform={`translate(${BX} ${BY})`} opacity={0.55}><Bucket fill={fill} t={f} colour="#2a9d94" ripple={false} /></g>
      </Bathroom>
    );
  }, ui: (f) => {
    const sec = Math.round(interpolate(f, [START.N14, ph('N14', 'gone')], [0, 60], clamp));
    return <Chip text={`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`} />;
  }},
  {from: START.N15, bg: '#0f1424', cam: [C(540, 960, 1), C(540, 960, 1.04)], draw: (f) => {
    const n = Math.round(interpolate(f, [START.N15 + 4, END('N15') - 6], [0, 550], clamp));
    return (
      <g>
        {Array.from({length: n}).map((_, i) => {
          const c = i % 25, r = Math.floor(i / 25);
          return (
            <g key={i} transform={`translate(${132 + c * 32} ${790 + r * 21})`}>
              <path d="M -12 -18 L 12 -18 L 9 0 L -9 0 Z" fill={r % 2 ? '#d9483b' : '#e0604f'} />
              <ellipse cx={0} cy={-18} rx={12} ry={3} fill={WATER} />
            </g>
          );
        })}
      </g>
    );
  }, ui: () => <StatCard from={START.N15 + 2} top={250} big="≈ 5,000" label="litres a year" small="our maths: 3 people × a 30-second wait × 9 litres a minute × 365 days. Your pipes may differ." source="Rate: NSW Government, Water" />},
  // ---- THE FIX, SHOWN
  {from: START.N16, wet: true, cam: [C(600, 1120, 1.2), C(600, 1140, 1.4)], draw: (f) => (
    <Bathroom id="x1" t={f} tap={1} water={1} yEnd={SURF + 30}>
      <g transform={`translate(${BX} ${BY})`}><Bucket fill={0.3} t={f} /></g>
      <Fig look={AAJI} id="x1a" x={810} keys={k1('rest', 'sideEye')} seed={1} />
    </Bathroom>
  )},
  {from: START.N17, wet: true, cam: [C(540, 1330, 1.9), C(540, 1300, 2.1)], draw: (f) => {
    const fill = 0.3 + 0.7 * ramp(f, START.N17, ph('N17', 'and it goes'));
    const hot = ramp(f, ph('N17', 'whole wait'), ph('N17', 'and it goes'));
    return (
      <Bathroom id="x2" t={f} tap={1} water={1} hot={hot} yEnd={SURF + 30 * (1 - fill)}>
        <g transform={`translate(${BX} ${BY})`}><Bucket fill={fill} t={f} /></g>
      </Bathroom>
    );
  }},
  {from: ph('N17', 'the plants'), cam: [C(330, 1250, 1.45), C(350, 1240, 1.58)], draw: (f) => {
    const s0 = ph('N17', 'the plants');
    const tilt = 70 * ramp(f, s0, s0 + 8);
    return (
      <g>
        <Balcony id="x3" t={f} wet={tilt > 40 ? 1 : 0} />
        <g transform="translate(360 1180)"><Mug tilt={tilt} /></g>
        {tilt > 40 && Array.from({length: 8}).map((_, i) => {
          const q = ((f / 6 + i / 8) % 1);
          return <circle key={i} cx={420 - 220 * q} cy={1150 + 210 * q * q} r={9} fill={WATER} stroke={INK} strokeWidth={2} />;
        })}
      </g>
    );
  }},
  {from: ph('N17', 'the mop'), cam: [C(560, 1480, 1.5), C(570, 1480, 1.6)], draw: (f) => {
    const x = 480 + 130 * Math.sin(f / 6);
    return (
      <g>
        <Hall id="x4" t={f} />
        <rect x={300} y={1530} width={520} height={60} rx={30} fill="#ffffff" opacity={0.25} />
        <g transform={`translate(0 ${FLOOR + 80})`}><Mop x={x} /></g>
        <g transform="translate(740 1680) scale(0.75)"><Bucket fill={0.8} t={f} /></g>
      </g>
    );
  }},
  {from: ph('N17', 'the flush'), cam: [C(520, 1300, 1.4), C(530, 1290, 1.5)], draw: (f) => {
    const s0 = ph('N17', 'the flush');
    const tilt = -55 * ramp(f, s0, s0 + 10);
    return (
      <Bathroom id="x5" t={f}>
        <g transform="translate(400 1700)"><Toilet /></g>
        <g transform="translate(720 1330)"><Bucket fill={0.8} t={f} tilt={tilt} ripple={false} /></g>
        {tilt < -35 && <path d={`M 560 1170 Q 470 1200 430 1340`} fill="none" stroke={WATER} strokeWidth={30} strokeLinecap="round" />}
      </Bathroom>
    );
  }},
  {from: START.N18, bg: '#f3e2c4', cam: [C(540, 960, 1), C(540, 960, 1.04)], draw: (f) => {
    const s0 = START.N18;
    const pop = (d: number) => spring({frame: f - s0 - d, fps: 30, config: {damping: 12, stiffness: 200}});
    return (
      <g>
        {[{x: 250, el: <Plant kind="curry" s={0.62} />}, {x: 520, el: <g transform="scale(0.55) translate(0 0)"><Mop x={0} /></g>}, {x: 790, el: <g transform="scale(0.6)"><Toilet /></g>}].map((it, i) => (
          <g key={i} transform={`translate(${it.x} 1000) scale(${pop(i * 4)})`} opacity={i === 2 ? 1 : 1}>
            {it.el}
            <g transform="translate(70 -40)"><Tick ok s={0.8} /></g>
          </g>
        ))}
        <g transform={`translate(540 1240) scale(${pop(16)})`}>
          <g transform="scale(0.8)"><Glass /></g>
          <g transform="translate(70 -70)"><Tick ok={false} s={1} /></g>
        </g>
      </g>
    );
  }, ui: (f) => (
    <>
      <div style={{position: 'absolute', left: 70, width: 860, top: 330, textAlign: 'center', fontFamily: 'InterBlack', fontSize: 64, color: INK, opacity: ramp(f, START.N18, START.N18 + 6)}}>PLANTS · MOP · FLUSH</div>
      <div style={{position: 'absolute', left: 70, width: 860, top: 420, textAlign: 'center', fontFamily: 'InterBlack', fontSize: 64, color: '#c8323a', opacity: ramp(f, START.N18 + 14, START.N18 + 20)}}>NOT FOR DRINKING</div>
    </>
  )},
  // ---- PAYOFF + WARM CLOSER
  {from: START.N19, wet: true, cam: [C(560, 1250, 1.15), C(560, 1260, 1.35)], draw: (f) => (
    <Bathroom id="z1" t={f} tap={1} water={1} yEnd={SURF + 20}>
      <g transform={`translate(${BX - 150} ${BY})`}><Bucket fill={0.4} t={f} /></g>
      <g transform={`translate(${BX + 150} ${BY + 10})`}><Bucket fill={0.3} t={f + 7} colour={TEAL} /></g>
    </Bathroom>
  )},
  {from: START.N20, cam: [C(560, 1080, 1.4), C(570, 1070, 1.55)], draw: (f) => (
    <Bathroom id="z2" t={f}>
      <Fig look={DEV} id="z2d" x={560} s={1.15} keys={k1('shrug', 'guilty')} g={[{at: START.N20, dur: 24, kind: 'tilt'}]} seed={5} />
      <g transform={`translate(${BX + 150} ${BY + 60})`}><Bucket fill={0.3} t={f} colour={TEAL} /></g>
    </Bathroom>
  )},
  {from: START.N21, cam: [C(560, 900, 2.1), C(560, 890, 2.35)], draw: (f) => (
    <Bathroom id="z3" t={f}>
      <Fig look={AAJI} id="z3a" x={560} s={1.2} keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: ph('N21', 'She was'), e: 'happy'}]} g={[{at: ph('N21', 'Again') - 4, dur: 22, kind: 'nod'}]} seed={1} />
    </Bathroom>
  )},
];

const MUSIC: string | null = null; // 'The Trapezist' (YouTube Audio Library) goes here at 0.12 once its file is in public/music/

const Frame: React.FC = () => {
  const f = useCurrentFrame();
  const si = SHOTS.reduce((acc, s, i) => (f >= s.from ? i : acc), 0);
  const shot = SHOTS[si];
  const end = SHOTS[si + 1]?.from ?? P02_DURATION;
  const k = Math.min(1, (f - shot.from) / Math.max(1, end - shot.from));
  const e = Easing.inOut(Easing.cubic)(k);
  const [a, b] = shot.cam;
  const cx = a.x + (b.x - a.x) * e;
  const cy = a.y + (b.y - a.y) * e;
  const z = a.z + (b.z - a.z) * e;
  const chunks = IDS.flatMap((id) => chunkLine(TEXT[id], START[id], LINES[id].frames));
  const cap = chunks.find((c) => f >= c.from && f < c.to + 3);
  const fade = (x: number, y: number) => interpolate(f, [x, x + 8, y - 8, y], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: shot.bg ?? '#bcd9d4'}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(540 960) scale(${z}) translate(${-cx} ${-cy})`}>{shot.draw(f, k)}</g>
      </svg>
      <AbsoluteFill style={{background: 'rgba(12,16,40,0.12)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)'}} />
      {shot.ui?.(f, k)}
      {cap && <WordCaption text={cap.text} />}
      {f < START.N02 && <TitleHint text="Why the bucket?" opacity={f < HOLD ? 1 : interpolate(f, [START.N02 - 8, START.N02], [1, 0], clamp)} />}
      <HintLine text="The wait goes down the drain" opacity={fade(START.N11 + 6, END('N12') + 2)} />
    </AbsoluteFill>
  );
};

export const P02ShowerBucket: React.FC = () => {
  const f = useCurrentFrame();
  // shower noise under every shot with running water
  const wetRuns: [number, number][] = [];
  SHOTS.forEach((s, i) => {
    if (!s.wet || s.from < HOLD) return;
    const to = SHOTS[i + 1]?.from ?? P02_DURATION;
    const last = wetRuns[wetRuns.length - 1];
    if (last && last[1] === s.from) last[1] = to;
    else wetRuns.push([s.from, to]);
  });
  return (
    <AbsoluteFill>
      {f < HOLD ? <Freeze frame={0}><Frame /></Freeze> : <Frame />}
      {MUSIC && <Audio src={staticFile(MUSIC)} volume={0.12} />}
      {IDS.map((id) => (
        <Sequence key={id} from={START[id]} layout="none"><Audio src={staticFile(`vo/${DEV_LINES.includes(id) ? 'p02-dev' : 'p02'}/${id}.wav`)} /></Sequence>
      ))}
      {wetRuns.map(([a, b]) => (
        <Sequence key={'w' + a} from={a} durationInFrames={b - a} layout="none"><Audio src={staticFile('sfx/shower.wav')} loop volume={(fr) => 0.2 * Math.min(1, fr / 6, (b - a - fr) / 6)} /></Sequence>
      ))}
      {SHOTS.slice(2).map((s, i) => (
        <Sequence key={'c' + i} from={s.from} layout="none"><Audio src={staticFile('sfx/click.wav')} volume={0.2} /></Sequence>
      ))}
      <Sequence from={START.N01 + 20} layout="none"><Audio src={staticFile('sfx/clack.wav')} volume={0.7} /></Sequence>
      <Sequence from={ph('N04', 'trips')} layout="none"><Audio src={staticFile('sfx/bonk.wav')} volume={0.7} /></Sequence>
      <Sequence from={ph('N06', 'She just') + 14} layout="none"><Audio src={staticFile('sfx/clack.wav')} volume={0.7} /></Sequence>
      <Sequence from={START.N13 + 4} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={START.N15 + 2} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.6} /></Sequence>
      <Sequence from={START.N20} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
