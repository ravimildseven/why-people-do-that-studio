import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {K, Background} from '../kinetic/Design';
import {INK} from '../kit/Person';
import {MIKA, DEV, AAJI} from '../cast';
import {clamp, Line, Tag, Stack, Spoken, SourceLine, phraseFrame} from '../kinetic/Kit';
import {RigFigure, RigBadge, talkFrom} from '../kinetic/RigActor';
import lines from '../../public/vo/s04/lines.json';

// Short S04: "Why yawns are contagious" (episodes/s04-yawns/SCRIPT.md)
// Hook (one yawn, whole room) → problem → fact (Provine 1986: 55% vs 21%) → why (a broadly tuned yawn detector,
// Provine 2005) → why have it (group alertness, a hypothesis, Gallup 2022) → fix (nose breathing / cool forehead,
// Gallup & Gallup 2007) → caveat (small study, debated) → twist (did you just yawn?) that loops to the opening yawn.

type N = 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'N6' | 'N7' | 'N8' | 'N9' | 'N10';
const IDS: N[] = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9', 'N10'];
const LINES = lines as Record<N, {seconds: number; frames: number; mouth: number[]}>;
const TEXT: Record<N, string> = {
  N1: 'One person yawns… and suddenly the whole room is yawning.',
  N2: "You weren't even tired. So why did you catch it?",
  N3: 'In a classic study, people watched a five-minute video of yawns. More than half yawned too.',
  N4: "Your brain seems to have a yawn detector, and it isn't picky. Covering the mouth doesn't stop it.",
  N5: 'Even reading about yawns can set one off.',
  N6: 'Why have it at all? One idea: a yawn tells the group to stay alert, so everyone syncs up.',
  N7: 'Want to stop one? Breathe through your nose. Or cool your forehead.',
  N8: 'In a lab test, nose breathers and people with a cold pack on their forehead caught far fewer yawns.',
  N9: 'One catch: it was a small study, and why it works is still debated.',
  N10: 'So… did you just yawn?',
};
const START = {} as Record<N, number>;
let t0 = 8;
IDS.forEach((id, i) => {
  START[id] = t0;
  t0 += LINES[id].frames + (i === 0 ? 10 : 8);
});
const at = (n: N, phrase: string) => phraseFrame(TEXT[n], START[n], LINES[n].frames, phrase);
const end = (n: N) => START[n] + LINES[n].frames;
// after the last line Mika feels it coming and yawns: hold for it, then loop back to Dev's opening yawn
const FINAL_YAWN = end('N10') + 10;
export const S04_DURATION = FINAL_YAWN + 66;

// scene cuts (every ~2–5 s): split N3 (study → result), N4 (detector → mouth covered), N6 (question → idea)
const SCENES = [
  0,
  START.N2 - 5,
  START.N3 - 5,
  at('N3', 'More than half') - 2,
  START.N4 - 5,
  at('N4', 'Covering') - 2,
  START.N5 - 5,
  START.N6 - 5,
  at('N6', 'One idea') - 2,
  START.N7 - 5,
  START.N8 - 5,
  START.N9 - 5,
  START.N10 - 5,
];

// ---------- props drawn in code (no text inside graphics)
const Screen: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode}> = ({x, y, w, h, children}) => (
  <g>
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={26} fill={INK} />
    <rect x={x} y={y} width={w} height={h} rx={14} fill={K.night3} />
    <clipPath id={`scr${x}${y}`}><rect x={x} y={y} width={w} height={h} rx={14} /></clipPath>
    <g clipPath={`url(#scr${x}${y})`}>{children}</g>
  </g>
);

// a phone with blank lines of text (no invented words on screen)
const Article: React.FC<{x: number; y: number; scroll: number}> = ({x, y, scroll}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={0} width={300} height={560} rx={42} fill={INK} />
    <rect x={16} y={20} width={268} height={520} rx={30} fill={K.cream} />
    <clipPath id="artc"><rect x={16} y={20} width={268} height={520} rx={30} /></clipPath>
    <g clipPath="url(#artc)" transform={`translate(0 ${-scroll})`}>
      <rect x={40} y={56} width={220} height={120} rx={12} fill="#c9d3ea" />
      {Array.from({length: 18}, (_, i) => (
        <rect key={i} x={40} y={200 + i * 34} width={i % 4 === 3 ? 130 : 220} height={14} rx={7} fill="#b8bdd6" />
      ))}
    </g>
  </g>
);

const ColdPack: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-44} width={220} height={88} rx={36} fill="#bfe6ff" stroke={INK} strokeWidth={7} />
    {[-50, 0, 50].map((dx) => (
      <g key={dx} stroke="#5aa9e6" strokeWidth={6} strokeLinecap="round">
        <line x1={dx} y1={-20} x2={dx} y2={20} />
        <line x1={dx - 17} y1={-10} x2={dx + 17} y2={10} />
        <line x1={dx - 17} y1={10} x2={dx + 17} y2={-10} />
      </g>
    ))}
  </g>
);

// air going in through the nose: three short curved strokes that flow toward the face
const NoseAir: React.FC<{x: number; y: number; from: number}> = ({x, y, from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const p = ((f - from + i * 8) % 24) / 24;
        return <path key={i} d={`M ${x + 150 - 110 * p} ${y - 30 + i * 30} q -30 -12 -60 0`} fill="none" stroke={K.blue} strokeWidth={9} strokeLinecap="round" opacity={Math.sin(Math.PI * p)} />;
      })}
    </g>
  );
};

// one yawn gesture spanning [at, at + dur]
const Y = (atF: number, dur = 46) => ({at: atF, dur, kind: 'yawn' as const});

// ---------- scenes
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const mika = at('N1', 'suddenly');
  const aaji = at('N1', 'whole room');
  const drop = interpolate(f, [aaji + 16, aaji + 30], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1220, r: 680, color: K.yellow, o: 0.22}} />
      {/* in-house rig: Dev stretches and yawns huge (the most striking moment, from frame 0) */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigFigure look={DEV} id="s4hook" x={540} y={1760} s={1.4} seed={1}
          keys={[{at: 0, pose: 'stretch', e: 'tired'}, {at: 50, pose: 'rest', e: 'tired'}]}
          gestures={[Y(0, 54)]} />
      </svg>
      {/* then it spreads: Mika and Aaji catch it */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigBadge look={MIKA} id="s4hm" cx={230} cy={1180} r={150} from={mika - 4} seed={2} lookAt={[0.7, 0]}
          keys={[{at: 0, e: 'curious'}]} gestures={[Y(mika + 6, 44)]} />
        <RigBadge look={AAJI} id="s4ha" cx={760} cy={1280} r={150} from={aaji - 4} seed={3} lookAt={[-0.7, 0]} glassesDrop={drop}
          keys={[{at: 0, e: 'neutral'}]} gestures={[Y(aaji + 4, 40)]} />
      </svg>
      <Tag text="10:30 PM · one yawn" color={K.yellow} from={0} still />
      <Stack top={250}>
        <Line text="Why yawns" size={110} from={0} still />
        <Line text="are" size={110} from={0} still />
        <Line text="contagious" size={120} block={K.yellow} from={0} still />
      </Stack>
    </AbsoluteFill>
  );
};

const Problem: React.FC = () => (
  <AbsoluteFill>
    <Background glow={{x: 540, y: 1150, r: 620, color: K.coral, o: 0.22}} />
    <Tag text="Wide awake" color={K.coral} from={SCENES[1]} />
    <Stack top={250}>
      <Line text="Not tired." size={140} from={SCENES[1] + 4} />
      <Line text="Caught it" size={140} block={K.coral} from={at('N2', 'So why')} />
      <Line text="anyway." size={140} from={at('N2', 'So why') + 6} />
    </Stack>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <RigBadge look={MIKA} id="s4pm" cx={500} cy={1160} r={250} from={SCENES[1] + 2} seed={4}
        keys={[{at: 0, e: 'happy'}, {at: at('N2', 'So why'), e: 'shocked'}]}
        gestures={[Y(SCENES[1] + 8, 30), {at: at('N2', 'catch'), dur: 20, kind: 'tilt'}]} />
    </svg>
  </AbsoluteFill>
);

// the study: a five-minute video of yawns on a screen, watched
const Study: React.FC = () => {
  const f = useCurrentFrame();
  const loop = (SCENES[2] + 4);
  // Dev yawns on the screen over and over (the 30 repetitions)
  const yawns = [0, 1, 2].map((k) => Y(loop + k * 40, 36));
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1100, r: 620, color: K.blue, o: 0.2}} />
      <Tag text="A classic study" color={K.blue} from={SCENES[2]} />
      <Stack top={250}>
        <Line text="5 minutes" size={130} from={SCENES[2] + 4} />
        <Line text="of yawns" size={130} block={K.blue} from={SCENES[2] + 12} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Screen x={130} y={700} w={660} h={520}>
          <RigBadge look={DEV} id="s4sd" cx={460} cy={990} r={240} from={SCENES[2]} seed={5} bg={K.night3}
            keys={[{at: 0, e: 'tired'}]} gestures={yawns} />
        </Screen>
        <rect x={180} y={1232} width={560 * interpolate(f, [SCENES[2], SCENES[3]], [0.05, 0.6], clamp)} height={14} rx={7} fill={K.coral} />
      </svg>
    </AbsoluteFill>
  );
};

// cutaway: the result, 55% vs 21% (yawns vs smiles)
const Result: React.FC = () => {
  const f = useCurrentFrame();
  const grow = interpolate(f, [SCENES[3] + 6, SCENES[3] + 40], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const base = 1400;
  const bars = [
    {label: 'Watched yawns', v: 55, c: K.coral, x: 160},
    {label: 'Watched smiles', v: 21, c: '#5b6aa8', x: 540},
  ];
  return (
    <AbsoluteFill>
      <Background glow={{x: 380, y: 1100, r: 620, color: K.coral, o: 0.2}} />
      <Tag text="Who yawned" color={K.coral} from={SCENES[3]} />
      <Stack top={250}>
        <Line text="More than" size={130} from={SCENES[3] + 2} />
        <Line text="half" size={150} block={K.coral} from={SCENES[3] + 8} />
      </Stack>
      <SourceLine text="Provine, 1986 · Ethology · a 5-minute video of 30 yawns, or of smiles" top={640} from={SCENES[3] + 14} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={120} y1={base} x2={920} y2={base} stroke={K.mute} strokeWidth={5} />
        {bars.map((b) => (
          <g key={b.label}>
            <rect x={b.x} y={base - b.v * 9 * grow} width={300} height={b.v * 9 * grow} rx={18} fill={b.c} />
            <text x={b.x + 150} y={base - b.v * 9 * grow - 26} textAnchor="middle" fontFamily="InterBlack" fontSize={92} fill={b.c === K.coral ? K.coral : K.mute}>{Math.round(b.v * grow)}%</text>
            <text x={b.x + 150} y={base + 56} textAnchor="middle" fontFamily="InterXB" fontSize={38} fill={b.c === K.coral ? K.coral : K.mute}>{b.label}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// why: a yawn detector in the brain (a radar ping on a yawning face)
const Detector: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.blue, o: 0.22}} />
      <Tag text="Why it spreads" color={K.blue} from={SCENES[4]} />
      <Stack top={250}>
        <Line text="A yawn" size={140} from={SCENES[4] + 4} />
        <Line text="detector" size={140} block={K.blue} from={at('N4', 'detector')} />
      </Stack>
      <Spoken text="…and it isn't picky." from={at('N4', 'and it')} to={at('N4', 'Covering')} top={700} size={56} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2].map((i) => {
          const p = ((f - SCENES[4] + i * 14) % 42) / 42;
          return <circle key={i} cx={470} cy={1170} r={150 + 260 * p} fill="none" stroke={K.blue} strokeWidth={8} opacity={(1 - p) * 0.8} />;
        })}
        <RigBadge look={DEV} id="s4dd" cx={470} cy={1170} r={180} from={SCENES[4] + 4} seed={6}
          keys={[{at: 0, e: 'tired'}]} gestures={[Y(SCENES[4] + 14, 44)]} />
      </svg>
    </AbsoluteFill>
  );
};

// the mouth covered: the yawn still spreads
const Covered: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = SCENES[5];
  const cover = spring({frame: f - s0 - 2, fps: 30, config: {damping: 14, stiffness: 200}});
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.yellow, o: 0.18}} />
      <Tag text="Mouth covered?" color={K.yellow} from={s0} />
      <Stack top={250}>
        <Line text="Still" size={150} from={s0 + 4} />
        <Line text="spreads" size={150} block={K.yellow} from={at('N4', 'stop')} />
      </Stack>
      <SourceLine text="Provine, 2005 · American Scientist · faces with the mouth masked worked as well" top={720} from={s0 + 12} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigBadge look={DEV} id="s4cd" cx={300} cy={1140} r={170} from={s0} seed={7}
          keys={[{at: 0, e: 'tired'}]} gestures={[Y(s0 + 2, 44)]} />
        {/* a blank bar hides Dev's mouth */}
        <rect x={300 - 120} y={1176} width={240} height={110 * cover} rx={16} fill={K.yellow} stroke={INK} strokeWidth={7} />
        <path d={`M 500 1140 L 600 1140`} stroke={K.cream} strokeWidth={12} strokeLinecap="round" />
        <path d="M 582 1118 L 606 1140 L 582 1162" fill="none" stroke={K.cream} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <RigBadge look={AAJI} id="s4ca" cx={760} cy={1140} r={150} from={s0 + 10} seed={8} lookAt={[-0.8, 0]}
          keys={[{at: 0, e: 'neutral'}]} gestures={[Y(at('N4', 'stop') - 4, 42)]} />
      </svg>
    </AbsoluteFill>
  );
};

const Reading: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = SCENES[6];
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.cream, o: 0.14}} />
      <Tag text="Even this" color={K.cream} from={s0} />
      <Stack top={250}>
        <Line text="Just" size={140} from={s0 + 4} />
        <Line text="reading" size={150} block={K.cream} from={at('N5', 'reading')} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Article x={150} y={760} scroll={interpolate(f, [s0, s0 + 80], [0, 120], clamp)} />
        <RigBadge look={MIKA} id="s4rm" cx={700} cy={1090} r={180} from={s0 + 2} seed={9} lookAt={[-0.6, 0.6]}
          keys={[{at: 0, e: 'curious'}]} gestures={[Y(at('N5', 'set one') - 6, 40)]} />
      </svg>
      <SourceLine text="Provine, 2005 · reading about yawns set off more yawns than reading about hiccups" top={1380} from={s0 + 14} />
    </AbsoluteFill>
  );
};

const WhyHave: React.FC = () => (
  <AbsoluteFill>
    <Background glow={{x: 540, y: 1000, r: 620, color: K.mute, o: 0.18}} />
    <Stack top={560}>
      <Line text="Why have it" size={130} from={SCENES[7] + 2} />
      <Line text="at all?" size={150} block={K.cream} from={at('N6', 'at all')} />
    </Stack>
  </AbsoluteFill>
);

// one idea: a yawn ripples through the group, then everyone is alert together
const Group: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = SCENES[8];
  const sync = at('N6', 'stay alert');
  const xs = [220, 470, 720];
  const looks = [DEV, MIKA, AAJI];
  return (
    <AbsoluteFill>
      <Background glow={{x: 470, y: 1150, r: 620, color: K.yellow, o: 0.2}} />
      <Tag text="One idea" color={K.yellow} from={s0} />
      <Stack top={250}>
        <Line text="Stay" size={150} from={s0 + 4} />
        <Line text="alert" size={150} block={K.yellow} from={sync} />
      </Stack>
      <SourceLine text="Gallup, 2022 · Animal Behaviour · a hypothesis, not settled" top={720} from={s0 + 14} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {xs.map((x, i) => (
          <RigBadge key={i} look={looks[i]} id={`s4g${i}`} cx={x} cy={1120} r={118} from={s0 + 2 + i * 4} seed={10 + i}
            keys={[{at: 0, e: 'tired'}, {at: sync + 20, e: 'curious'}]}
            gestures={[Y(s0 + 6 + i * 10, 34), {at: at('N6', 'syncs') + i * 2, dur: 16, kind: 'bounce'}]} />
        ))}
        {/* a shared "alert" ring once they sync up */}
        <rect x={80} y={980} width={780} height={280} rx={140} fill="none" stroke={K.yellow} strokeWidth={8}
          opacity={interpolate(f, [at('N6', 'syncs'), at('N6', 'syncs') + 8], [0, 1], clamp)} />
      </svg>
    </AbsoluteFill>
  );
};

const Fix: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = SCENES[9];
  const nose = at('N7', 'Breathe');
  const cool = at('N7', 'Or cool');
  const pack = spring({frame: f - cool, fps: 30, config: {damping: 12, stiffness: 180}});
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.blue, o: 0.22}} />
      <Tag text="The fix" color={K.blue} from={s0} />
      <Stack top={250}>
        <Line text="Nose" size={140} from={nose} />
        <Line text="breathing" size={140} block={K.blue} from={nose + 6} />
        <Line text="or a cool head" size={84} from={cool} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigBadge look={MIKA} id="s4fm" cx={420} cy={1180} r={230} from={s0 + 2} seed={12}
          keys={[{at: 0, e: 'neutral'}, {at: nose, e: 'happy'}]} />
        <NoseAir x={330} y={1235} from={nose} />
        {f >= cool && <g transform={`translate(0 ${-200 * (1 - pack)})`} opacity={Math.min(1, pack * 1.5)}><ColdPack x={420} y={1080} s={0.72} /></g>}
      </svg>
    </AbsoluteFill>
  );
};

const Evidence: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = SCENES[10];
  const grow = interpolate(f, [s0 + 10, s0 + 48], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const base = 1330;
  // two experiments, two pairs: mouth vs nose breathing, warm vs cold pack (heights are an illustration)
  const bars = [
    {label: 'Mouth', h: 400, c: '#5b6aa8', x: 110},
    {label: 'Nose', h: 0, c: K.blue, x: 300},
    {label: 'Warm', h: 360, c: '#5b6aa8', x: 560},
    {label: 'Cold', h: 80, c: K.blue, x: 750},
  ];
  return (
    <AbsoluteFill>
      <Background glow={{x: 640, y: 1100, r: 620, color: K.blue, o: 0.16}} />
      <Tag text="In a lab test" color={K.blue} from={s0} />
      <Stack top={250}>
        <Line text="Far fewer" size={140} from={s0 + 4} />
        <Line text="yawns" size={150} block={K.blue} from={at('N8', 'far fewer')} />
      </Stack>
      <SourceLine text="Gallup & Gallup, 2007 · Evolutionary Psychology" top={680} from={s0 + 14} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={90} y1={base} x2={940} y2={base} stroke={K.mute} strokeWidth={5} />
        {bars.map((b) => (
          <g key={b.label}>
            <rect x={b.x} y={base - Math.max(8, b.h * grow)} width={170} height={Math.max(8, b.h * grow)} rx={16} fill={b.c} />
            <text x={b.x + 85} y={base + 54} textAnchor="middle" fontFamily="InterXB" fontSize={36} fill={b.c === K.blue ? K.blue : K.mute}>{b.label}</text>
          </g>
        ))}
        <text x={195 + 95} y={base + 110} textAnchor="middle" fontFamily="InterSB" fontSize={30} fill={K.mute}>breathing</text>
        <text x={645 + 95} y={base + 110} textAnchor="middle" fontFamily="InterSB" fontSize={30} fill={K.mute}>forehead pack</text>
        <text x={920} y={base - 470} textAnchor="end" fontFamily="InterSB" fontSize={30} fill={K.mute}>caught a yawn (illustration)</text>
      </svg>
    </AbsoluteFill>
  );
};

const Catch: React.FC = () => (
  <AbsoluteFill>
    <Background glow={{x: 540, y: 1150, r: 620, color: K.mute, o: 0.18}} />
    <Tag text="One catch" color={K.mute} from={SCENES[11]} />
    <Stack top={250}>
      <Line text="Small study." size={130} from={at('N9', 'small')} />
      <Line text="Still" size={140} from={at('N9', 'why it')} />
      <Line text="debated." size={150} block={K.cream} from={at('N9', 'debated')} />
    </Stack>
    <SourceLine text="The brain-cooling idea behind it is a hypothesis" top={900} from={at('N9', 'why it') + 6} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <RigBadge look={AAJI} id="s4ka" cx={470} cy={1220} r={190} from={SCENES[11] + 4} seed={13}
        keys={[{at: 0, e: 'sideEye'}]} gestures={[{at: at('N9', 'debated') - 6, dur: 30, kind: 'tilt'}]} />
    </svg>
  </AbsoluteFill>
);

const Twist: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = SCENES[12];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffcf8a 0%, #ff9f7a 55%, #7a5aa8 100%)'}} />
      <Stack top={250}>
        <Line text="Did you" size={150} color={K.ink} from={s0 + 4} />
        <Line text="just yawn?" size={150} block={K.cream} from={at('N10', 'did you') + 4} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M -20 1600 C 160 1540 300 1640 520 1580 C 720 1526 880 1630 1100 1560 L 1100 1940 L -20 1940 Z" fill="#7a5aa8" />
      </svg>
      {/* Mika points at the viewer... then catches it herself */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigFigure look={MIKA} id="s4tw" x={500} y={1760} s={1.4} seed={14}
          keys={[{at: 0, pose: 'point', e: 'sideEye'}, {at: FINAL_YAWN - 8, pose: 'stretch', e: 'tired'}]}
          gestures={[Y(FINAL_YAWN, 56)]} talk={talkFrom(f, START.N10, LINES.N10.mouth)} />
      </svg>
    </AbsoluteFill>
  );
};

const SCENE_COMPONENTS = [Hook, Problem, Study, Result, Detector, Covered, Reading, WhyHave, Group, Fix, Evidence, Catch, Twist];

export const S04Yawns: React.FC = () => {
  const f = useCurrentFrame();
  const i = SCENES.reduce((acc, s, k) => (f >= s ? k : acc), 0);
  const Scene = SCENE_COMPONENTS[i];
  const punch = i === 0 ? 1 : interpolate(f - SCENES[i], [0, 7], [1.06, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const yawnSfx = [2, at('N1', 'suddenly') + 6, at('N1', 'whole room') + 4, FINAL_YAWN];
  return (
    <AbsoluteFill style={{background: K.night1}}>
      <AbsoluteFill style={{transform: `scale(${punch})`}}>
        <Scene />
      </AbsoluteFill>
      <Audio src={staticFile('music/s04-bed.wav')} volume={0.16} />
      {IDS.map((n) => (
        <Sequence key={n} from={START[n]} layout="none"><Audio src={staticFile(`vo/s04/${n}.wav`)} /></Sequence>
      ))}
      {SCENES.slice(1).map((s) => (
        <Sequence key={'c' + s} from={s - 3} layout="none"><Audio src={staticFile('sfx/swish.wav')} /></Sequence>
      ))}
      {yawnSfx.map((t, k) => (
        <Sequence key={'y' + k} from={t} layout="none"><Audio src={staticFile('sfx/yawn.wav')} volume={k === 3 ? 0.6 : 0.3} /></Sequence>
      ))}
      {[at('N2', 'So why'), at('N4', 'stop'), at('N6', 'syncs'), at('N8', 'far fewer'), at('N9', 'debated')].map((t, k) => (
        <Sequence key={'p' + k} from={t} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
      ))}
      <Sequence from={SCENES[3] + 40} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
