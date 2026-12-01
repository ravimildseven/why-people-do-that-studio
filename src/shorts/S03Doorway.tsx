import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {K, Background} from '../kinetic/Design';
import {INK} from '../kit/Person';
import {MIKA, DEV, AAJI} from '../cast';
import {clamp, Line, Tag, Stack, Spoken, SourceLine, phraseFrame} from '../kinetic/Kit';
import {RigFigure, RigBadge, talkFrom} from '../kinetic/RigActor';
import lines from '../../public/vo/s03/lines.json';

// Short S03: "Why you forget why you walked into the room" (episodes/s03-doorway/SCRIPT.md)
// Hook → problem → why (doorway effect, lab) → why explained → trap → fix (say it out loud) → evidence
// (production effect) → caveat (2021 replication) → payoff. No numbers on screen (owner decision, Dec 1).

type N = 'N1' | 'N2' | 'N3' | 'N4' | 'N5' | 'N6' | 'N7' | 'N8' | 'N9';
const IDS: N[] = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9'];
const LINES = lines as Record<N, {seconds: number; frames: number; mouth: number[]}>;
const TEXT: Record<N, string> = {
  N1: 'You walk into the kitchen… and forget why. Sound familiar?',
  N2: 'You knew it a second ago. Then you walked through a door.',
  N3: 'In lab studies, people forgot more right after walking through a doorway than after walking the same distance inside one room.',
  N4: 'Researchers think a doorway starts a new scene, so your brain files the last one away.',
  N5: "And here's the trap. Walking back doesn't bring it back.",
  N6: 'The fix? Say it out loud as you walk. Scissors. Scissors.',
  N7: 'Words you say out loud stick better than words you only read silently.',
  N8: "One catch: a 2021 replication didn't always find the doorway effect. So it's a lab finding, not a law.",
  N9: 'But saying it out loud costs nothing. Scissors!',
};
const START = {} as Record<N, number>;
let t0 = 6;
IDS.forEach((id, i) => {
  START[id] = t0;
  t0 += LINES[id].frames + (i === 0 ? 10 : 8);
});
export const S03_DURATION = START.N9 + LINES.N9.frames + 16;
const at = (n: N, phrase: string) => phraseFrame(TEXT[n], START[n], LINES[n].frames, phrase);
const end = (n: N) => START[n] + LINES[n].frames;

// scene cuts: one per line, plus a cutaway inside N3 and a split inside N8 (cut every ~2–5 s)
const SCENES = [0, START.N2 - 5, START.N3 - 5, at('N3', 'than after') - 2, START.N4 - 5, START.N5 - 5, START.N6 - 5, START.N7 - 5, START.N8 - 5, at('N8', 'So it') - 2, START.N9 - 5];

// ---------- props drawn in code (no text inside graphics)
const Scissors: React.FC<{x: number; y: number; s?: number; open?: number; color?: string}> = ({x, y, s = 1, open = 0.3, color = K.blue}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => (
      <g key={d} transform={`rotate(${d * (8 + open * 14)})`}>
        <path d={`M 0 0 L ${d * 10} -120 Q ${d * 2} -130 ${-d * 6} -118 Z`} fill="#dfe6f2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={-d * 26} cy={44} r={26} fill="none" stroke={color} strokeWidth={14} />
        <path d={`M 0 0 L ${-d * 18} 22`} stroke={color} strokeWidth={14} strokeLinecap="round" />
      </g>
    ))}
    <circle cx={0} cy={0} r={7} fill={INK} />
  </g>
);

// thought bubble holding the scissors, or a question mark once it is forgotten
const Thought: React.FC<{x: number; y: number; s?: number; forget?: number; opacity?: number}> = ({x, y, s = 1, forget = 0, opacity = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <circle cx={-150} cy={190} r={16} fill={K.cream} stroke={INK} strokeWidth={6} />
    <circle cx={-112} cy={150} r={24} fill={K.cream} stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={150} ry={124} fill={K.cream} stroke={INK} strokeWidth={8} />
    <g opacity={1 - forget}><Scissors x={0} y={30} s={0.9} /></g>
    <text x={0} y={52} textAnchor="middle" fontFamily="InterBlack" fontSize={170} fill={K.coral} opacity={forget}>?</text>
  </g>
);

// a doorway in a dark wall with warm light beyond; `push` 0..1 walks the camera through it
const Doorway: React.FC<{push: number; cx?: number; cy?: number}> = ({push, cx = 540, cy = 1080}) => {
  const z = 1 + 9 * Math.pow(push, 2.2);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>
        <rect x={-2000} y={-2000} width={5080} height={5920} fill={K.night2} />
        <rect x={cx - 190} y={cy - 360} width={380} height={640} fill="#ffcf8a" />
        <rect x={cx - 190} y={cy + 180} width={380} height={100} fill="#f2a66b" />
        {/* open door leaf, frame and trim */}
        <path d={`M ${cx + 190} ${cy - 360} L ${cx + 290} ${cy - 330} L ${cx + 290} ${cy + 250} L ${cx + 190} ${cy + 280} Z`} fill={K.night3} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={cx + 270} cy={cy - 30} r={9} fill={K.yellow} />
        <rect x={cx - 210} y={cy - 380} width={420} height={680} fill="none" stroke="#5b6aa8" strokeWidth={22} />
        <rect x={-2000} y={cy + 290} width={5080} height={2000} fill="#141735" />
      </g>
    </svg>
  );
};

const Bubble: React.FC<{x: number; y: number; w: number; from: number; children: React.ReactNode; size?: number}> = ({x, y, w, from, children, size = 62}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - from, fps, config: {damping: 12, stiffness: 200}});
  if (f < from) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${s})`, transformOrigin: 'right bottom'}}>
      <div style={{background: K.cream, border: `7px solid ${INK}`, borderRadius: 40, padding: '24px 34px 18px', fontFamily: 'InterXB', fontSize: size, lineHeight: 1.1, color: K.ink}}>{children}</div>
      <svg width={70} height={50} style={{position: 'absolute', right: 60, bottom: -43}}>
        <path d="M 20 0 L 60 44 L 66 0" fill={K.cream} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={0} y={0} width={70} height={6} fill={K.cream} />
      </svg>
    </div>
  );
};
const Waves: React.FC<{x: number; y: number; from: number}> = ({x, y, from}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {[0, 1, 2].map((i) => {
        const o = interpolate((f - from + i * 6) % 24, [0, 12, 24], [0, 1, 0]);
        return <path key={i} d={`M ${x + i * 34} ${y - i * 26} q 30 70 0 140`} fill="none" stroke={K.yellow} strokeWidth={10} strokeLinecap="round" opacity={o} />;
      })}
    </svg>
  );
};

// ---------- scenes
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const forget = interpolate(f, [at('N1', 'forget') - 4, at('N1', 'forget') + 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Background glow={{x: 560, y: 1200, r: 650, color: K.blue, o: 0.3}} />
      {/* in-house rig acting: looks up at the thought, hand to chin, loses it, shrugs */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigFigure look={MIKA} id="s3hook" x={600} y={1650} s={1.45} seed={1}
          keys={[{at: 0, pose: 'rest', e: 'curious'}, {at: at('N1', 'kitchen'), pose: 'think', e: 'curious'}, {at: at('N1', 'forget') - 2, pose: 'rest', e: 'shocked'}, {at: at('N1', 'Sound'), pose: 'shrug', e: 'guilty'}]}
          gestures={[{at: at('N1', 'forget') - 2, dur: 14, kind: 'bounce'}, {at: at('N1', 'Sound'), dur: 36, kind: 'tilt'}]} />
      </svg>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Thought x={250} y={860} s={0.95} forget={forget} />
      </svg>
      <Tag text="Kitchen · just now" color={K.blue} from={0} still />
      <Stack top={250}>
        <Line text="Why you forget" size={82} from={0} still />
        <Line text="why you walked" size={82} from={0} still />
        <Line text="into the room" size={88} block={K.yellow} from={0} still />
      </Stack>
    </AbsoluteFill>
  );
};

const Problem: React.FC = () => {
  const f = useCurrentFrame();
  const door = at('N2', 'Then');
  const push = interpolate(f, [door, end('N2') + 4], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  const leave = interpolate(f, [door + 6, end('N2')], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Doorway push={push} cy={1180} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* the thought stays behind as you walk through */}
        <Thought x={300 - 260 * leave} y={900 + 420 * leave} s={0.85 * (1 - 0.7 * leave)} opacity={1 - leave} />
      </svg>
      <Tag text="A second ago" color={K.blue} from={SCENES[1]} />
      <Stack top={250}>
        <div style={{opacity: interpolate(push, [0.15, 0.4], [1, 0], clamp)}}>
          <Line text="You knew it." size={130} from={SCENES[1] + 4} />
          <Line text="Then:" size={130} from={door} />
        </div>
        <Line text="a door." size={150} block={K.coral} from={door + 6} />
      </Stack>
    </AbsoluteFill>
  );
};

const Why: React.FC = () => (
  <AbsoluteFill>
    <Background glow={{x: 540, y: 1150, r: 620, color: K.coral, o: 0.2}} />
    <Tag text="Psychologists call it" color={K.coral} from={SCENES[2]} />
    <Stack top={250}>
      <Line text="The doorway" size={136} from={SCENES[2] + 4} />
      <Line text="effect" size={150} block={K.coral} from={SCENES[2] + 12} />
    </Stack>
    <Spoken text="In lab studies, people forgot more right after walking through a doorway…" from={START.N3} to={at('N3', 'than after')} top={700} size={52} />
    <SourceLine text="Radvansky & Copeland, 2006 · Memory & Cognition" top={930} from={START.N3 + 20} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform="translate(150 1060) scale(0.62)">
        <rect x={0} y={0} width={380} height={640} fill="#ffcf8a" />
        <rect x={-20} y={-20} width={420} height={680} fill="none" stroke="#5b6aa8" strokeWidth={22} />
      </g>
      <Thought x={640} y={1180} s={0.9} forget={1} />
    </svg>
  </AbsoluteFill>
);

// cutaway: same walk, two maps (top-down). One room vs through a door. Illustration only, no numbers.
const Compare: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [SCENES[3] + 4, SCENES[3] + 40], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const room = (y: number, door: boolean, label: string, c: string) => (
    <g>
      <rect x={110} y={y} width={720} height={210} rx={18} fill={K.night3} stroke="#5b6aa8" strokeWidth={8} />
      {door && <rect x={455} y={y - 6} width={30} height={222} fill={K.night1} />}
      {door && <rect x={460} y={y + 70} width={20} height={70} fill="#ffcf8a" />}
      <circle cx={170} cy={y + 105} r={18} fill={c} />
      <line x1={170} y1={y + 105} x2={170 + 600 * k} y2={y + 105} stroke={c} strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" />
      <circle cx={170 + 600 * k} cy={y + 105} r={22} fill={c} stroke={INK} strokeWidth={5} />
      <text x={110} y={y - 24} fontFamily="InterXB" fontSize={40} fill={c}>{label}</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1000, r: 600, color: K.blue, o: 0.18}} />
      <Tag text="Same distance" color={K.blue} from={SCENES[3]} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {room(420, false, 'One room', K.blue)}
        {room(800, true, 'Through a door', K.coral)}
        <g opacity={interpolate(f, [SCENES[3] + 40, SCENES[3] + 50], [0, 1], clamp)}>
          <text x={110} y={1170} fontFamily="InterXB" fontSize={44} fill={K.cream}>Forgot more:</text>
          <rect x={430} y={1132} width={200 + 200 * k} height={54} rx={14} fill={K.coral} />
          <text x={445} y={1172} fontFamily="InterXB" fontSize={36} fill={K.ink}>through a door</text>
        </g>
      </svg>
      <SourceLine text="Illustration of the study design · lab finding" top={1260} from={SCENES[3] + 30} />
    </AbsoluteFill>
  );
};

const Files: React.FC = () => {
  const f = useCurrentFrame();
  const away = interpolate(f, [at('N4', 'files') - 4, at('N4', 'away') + 6], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.yellow, o: 0.16}} />
      <Tag text="Researchers think" color={K.yellow} from={SCENES[4]} />
      <Stack top={250}>
        <Line text="New room," size={140} from={SCENES[4] + 4} />
        <Line text="new scene" size={140} block={K.yellow} from={at('N4', 'new scene')} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* the last scene (a card with the scissors) slides down into a file drawer */}
        <g transform={`translate(${300} ${760 + 440 * away}) scale(${1 - 0.45 * away})`}>
          <rect x={-170} y={-120} width={340} height={240} rx={22} fill={K.cream} stroke={INK} strokeWidth={8} />
          <Scissors x={0} y={20} s={0.7} />
        </g>
        <rect x={110} y={1230} width={380} height={190} rx={18} fill={K.night3} stroke="#5b6aa8" strokeWidth={8} />
        <rect x={110} y={1210} width={380} height={40} rx={10} fill="#5b6aa8" />
        <rect x={250} y={1310} width={100} height={22} rx={11} fill={K.yellow} />
      </svg>
      {/* Dev as the "researcher" who works it out: thinks, then nods */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigBadge look={DEV} id="s3dev" cx={720} cy={1010} r={190} from={SCENES[4] + 8} seed={2}
          keys={[{at: 0, e: 'curious'}, {at: at('N4', 'files'), e: 'happy'}]}
          gestures={[{at: at('N4', 'files'), dur: 26, kind: 'nod'}]} />
      </svg>
    </AbsoluteFill>
  );
};

const Trap: React.FC = () => {
  const f = useCurrentFrame();
  const back = interpolate(f, [at('N5', 'Walking'), at('N5', 'bring')], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.coral, o: 0.22}} />
      <Tag text="The trap" color={K.coral} from={SCENES[5]} />
      <Stack top={250}>
        <Line text="Walk back?" size={140} from={SCENES[5] + 4} />
        <Line text="Still gone." size={140} block={K.coral} from={at('N5', 'bring')} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <g transform="translate(130 760) scale(0.55)">
          <rect x={0} y={0} width={380} height={640} fill="#ffcf8a" />
          <rect x={-20} y={-20} width={420} height={680} fill="none" stroke="#5b6aa8" strokeWidth={22} />
        </g>
        {/* the arrow walks back through the door; the thought stays a question mark */}
        <path d={`M ${560} 1200 L ${560 - 330 * back} 1200`} stroke={K.cream} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${560 - 330 * back - 10} 1200 l 34 -26 M ${560 - 330 * back - 10} 1200 l 34 26`} stroke={K.cream} strokeWidth={14} strokeLinecap="round" />
        <Thought x={500} y={930} s={0.7} forget={1} />
      </svg>
      {/* Aaji's finger wag: nope */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigBadge look={AAJI} id="s3aaji" cx={720} cy={1230} r={190} from={at('N5', 'Walking') - 6} seed={3}
          keys={[{at: 0, e: 'sideEye'}]}
          gestures={[{at: at('N5', "doesn't"), dur: 32, kind: 'shake'}]} />
      </svg>
    </AbsoluteFill>
  );
};

const Fix: React.FC = () => {
  const f = useCurrentFrame();
  const say = at('N6', 'Scissors');
  const push = interpolate(f, [say - 6, end('N6') + 4], [0, 0.55], {...clamp, easing: Easing.in(Easing.quad)});
  return (
    <AbsoluteFill>
      <Doorway push={push} cy={1150} />
      <Tag text="The fix" color={K.yellow} from={SCENES[6]} />
      <Stack top={250}>
        <Line text="Say it" size={150} from={at('N6', 'Say')} />
        <Line text="out loud" size={150} block={K.yellow} from={at('N6', 'out loud')} />
      </Stack>
      {/* this time the thought comes with you */}
      <Bubble x={300} y={730} w={600} from={say} size={66}>“Scissors. Scissors.”</Bubble>
      <Waves x={830} y={1050} from={say} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigBadge look={MIKA} id="s3fix" cx={260} cy={1230} r={170} from={at('N6', 'Say')} seed={4}
          keys={[{at: 0, e: 'happy'}]} talk={talkFrom(f, START.N6, LINES.N6.mouth, say)}
          gestures={[{at: say, dur: 30, kind: 'bounce'}]} />
      </svg>
    </AbsoluteFill>
  );
};

const Evidence: React.FC = () => {
  const f = useCurrentFrame();
  const grow = interpolate(f, [SCENES[7] + 10, SCENES[7] + 50], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const base = 1380;
  const bars = [
    {label: 'Read silently', h: 280, c: '#5b6aa8', x: 200},
    {label: 'Said out loud', h: 410, c: K.yellow, x: 560},
  ];
  return (
    <AbsoluteFill>
      <Background glow={{x: 640, y: 1100, r: 620, color: K.yellow, o: 0.16}} />
      <Tag text="Why it works" color={K.yellow} from={SCENES[7]} />
      <Stack top={250}>
        <Line text="The production" size={112} from={SCENES[7] + 4} />
        <Line text="effect" size={140} block={K.yellow} from={SCENES[7] + 12} />
      </Stack>
      <Spoken text="Words you say out loud stick better than words you only read silently." from={START.N7} to={end('N7')} top={640} size={48} />
      <SourceLine text="MacLeod et al., 2010 · Journal of Experimental Psychology: Learning, Memory, and Cognition" top={810} from={START.N7 + 20} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <line x1={120} y1={base} x2={960} y2={base} stroke={K.mute} strokeWidth={5} />
        {bars.map((b) => (
          <g key={b.label}>
            <rect x={b.x} y={base - b.h * grow} width={300} height={b.h * grow} rx={18} fill={b.c} />
            <text x={b.x + 150} y={base + 56} textAnchor="middle" fontFamily="InterXB" fontSize={38} fill={b.c === K.yellow ? K.yellow : K.mute}>{b.label}</text>
          </g>
        ))}
        <text x={900} y={base - 450} textAnchor="end" fontFamily="InterSB" fontSize={30} fill={K.mute}>remembered (illustration)</text>
      </svg>
    </AbsoluteFill>
  );
};

const Catch: React.FC = () => {
  const f = useCurrentFrame();
  // four doors, one replication series: most doors leave the thought intact
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.mute, o: 0.18}} />
      <Tag text="One catch" color={K.mute} from={SCENES[8]} />
      <Stack top={250}>
        <Line text="Not every" size={140} from={SCENES[8] + 4} />
        <Line text="time" size={150} block={K.cream} from={at('N8', "didn't")} />
      </Stack>
      <Spoken text="A 2021 replication didn't always find the doorway effect." from={at('N8', 'a 2021')} to={at('N8', 'So it')} top={720} size={52} />
      <SourceLine text="McFadyen et al., 2021 · BMC Psychology · VR, video and real rooms" top={880} from={at('N8', 'a 2021') + 16} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {[0, 1, 2, 3].map((i) => {
          const o = interpolate(f, [at('N8', 'a 2021') + i * 6, at('N8', 'a 2021') + i * 6 + 8], [0, 1], clamp);
          return (
            <g key={i} opacity={o} transform={`translate(${130 + i * 200} 1030) scale(0.36)`}>
              <rect x={0} y={0} width={380} height={640} fill="#ffcf8a" />
              <rect x={-20} y={-20} width={420} height={680} fill="none" stroke="#5b6aa8" strokeWidth={26} />
              <g transform="translate(190 300) scale(1.4)"><Scissors x={0} y={0} s={1} color={K.night3} /></g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const Law: React.FC = () => (
  <AbsoluteFill>
    <Background glow={{x: 540, y: 1000, r: 620, color: K.cream, o: 0.12}} />
    <Stack top={520}>
      <Line text="A lab finding," size={118} from={SCENES[9] + 2} />
      <Line text="not a law." size={128} block={K.cream} from={at('N8', 'not a law')} />
    </Stack>
    <SourceLine text="Found in several lab studies · not in every replication" top={980} from={SCENES[9] + 10} />
  </AbsoluteFill>
);

const Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const say = at('N9', 'Scissors');
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffcf8a 0%, #ff9f7a 55%, #7a5aa8 100%)'}} />
      <Tag text="Costs nothing" color={K.cream} from={SCENES[10]} />
      <Stack top={250}>
        <Line text="Say it" size={150} color={K.ink} from={SCENES[10] + 4} />
        <Line text="as you go." size={150} block={K.cream} from={SCENES[10] + 10} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M -20 1600 C 160 1540 300 1640 520 1580 C 720 1526 880 1630 1100 1560 L 1100 1940 L -20 1940 Z" fill="#7a5aa8" />
      </svg>
      {/* in-house rig: Mika waves and says it */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigFigure look={MIKA} id="s3pay" x={470} y={1720} s={1.35} seed={5}
          keys={[{at: 0, pose: 'rest', e: 'happy'}, {at: say - 8, pose: 'wave', e: 'happy'}]}
          gestures={[{at: say - 2, dur: 40, kind: 'wave'}]} talk={talkFrom(f, START.N9, LINES.N9.mouth, say)} />
      </svg>
      <Bubble x={420} y={720} w={480} from={say} size={66}>“Scissors!”</Bubble>
      {f === S03_DURATION - 1 && <AbsoluteFill style={{background: '#fffaf0'}} />}
    </AbsoluteFill>
  );
};

const SCENE_COMPONENTS = [Hook, Problem, Why, Compare, Files, Trap, Fix, Evidence, Catch, Law, Payoff];

export const S03Doorway: React.FC = () => {
  const f = useCurrentFrame();
  const i = SCENES.reduce((acc, s, k) => (f >= s ? k : acc), 0);
  const Scene = SCENE_COMPONENTS[i];
  const punch = i === 0 ? 1 : interpolate(f - SCENES[i], [0, 7], [1.06, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: K.night1}}>
      <AbsoluteFill style={{transform: `scale(${punch})`}}>
        <Scene />
      </AbsoluteFill>
      <Audio src={staticFile('music/s03-bed.wav')} volume={0.16} />
      {IDS.map((n) => (
        <Sequence key={n} from={START[n]} layout="none"><Audio src={staticFile(`vo/s03/${n}.wav`)} /></Sequence>
      ))}
      {SCENES.slice(1).map((s) => (
        <Sequence key={'c' + s} from={s - 3} layout="none"><Audio src={staticFile('sfx/swish.wav')} /></Sequence>
      ))}
      <Sequence from={at('N2', 'Then') + 8} layout="none"><Audio src={staticFile('sfx/whoosh.wav')} volume={0.6} /></Sequence>
      {[at('N1', 'forget'), at('N5', 'bring'), at('N6', 'out loud'), at('N7', 'out loud'), at('N8', 'not a law')].map((t, k) => (
        <Sequence key={'p' + k} from={t} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
      ))}
      <Sequence from={at('N6', 'Scissors')} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
