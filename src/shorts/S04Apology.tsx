import React from 'react';
import {AbsoluteFill, Audio, Easing, Freeze, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {K, Background} from '../kinetic/Design';
import {INK} from '../kit/Person';
import {MIKA, DEV, AAJI} from '../cast';
import {clamp, Line, Tag, Stack, SourceLine} from '../kinetic/Kit';
import {RigFigure, RigBadge, talkFrom} from '../kinetic/RigActor';
import mikaLines from '../../public/vo/s04/lines.json';
import devLines from '../../public/vo/s04-dev/lines.json';

// Short S04 (owner's episode #3): "Why some people apologize for everything" (episodes/s04-apology/SCRIPT.md).
// 7 beats: hook (1 s static thumbnail hold) → show it → name it → why → fix shown in a scene → evidence → warm closer.
// Facts live on cards only; the narrator never explains them. All acting is the in-house rig.

type Clip = {seconds: number; frames: number; mouth: number[]};
const V = {...(mikaLines as Record<string, Clip>), ...(devLines as Record<string, Clip>)};
const DIR: Record<string, string> = {D1: 's04-dev', D2: 's04-dev'};

// every spoken clip and its start frame
const CUE: Record<string, number> = {
  M1: 32, N1: 66, // hook
  M2: 152, D1: 182, // show it: Dev bumps into Mika
  N2: 262, // show it: the late-reply text
  N3: 324, // name it
  N4: 426, // why
  N5: 590, M3: 668, M4: 728, // fix
  N6: 790, // evidence
  D2: 922, M5: 954, // closer
};
const end = (id: string) => CUE[id] + V[id].frames;
const SCENES = [0, 132, 240, 318, 420, 585, 770, 905];
export const S04_DURATION = 1035;
const HOLD = 30; // thumbnail hold: frames 0–29 are one still frame

// ---------- small parts
const Bubble: React.FC<{x: number; y: number; w: number; from: number; children: React.ReactNode; tail?: 'left' | 'right'; size?: number; still?: boolean; think?: boolean}> = ({x, y, w, from, children, tail = 'left', size = 60, still, think}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!still && f < from) return null;
  const s = still ? 1 : spring({frame: f - from, fps, config: {damping: 12, stiffness: 200}});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, transform: `scale(${s})`, transformOrigin: tail === 'left' ? 'left bottom' : 'right bottom'}}>
      <div style={{background: K.cream, border: `7px solid ${INK}`, borderRadius: think ? 60 : 40, padding: '22px 32px 16px', fontFamily: 'InterXB', fontSize: size, lineHeight: 1.1, color: K.ink}}>{children}</div>
      {think ? (
        <svg width={120} height={90} style={{position: 'absolute', [tail]: 30, bottom: -86}}>
          <circle cx={tail === 'left' ? 40 : 80} cy={22} r={16} fill={K.cream} stroke={INK} strokeWidth={6} />
          <circle cx={tail === 'left' ? 22 : 98} cy={62} r={10} fill={K.cream} stroke={INK} strokeWidth={5} />
        </svg>
      ) : (
        <svg width={70} height={50} style={{position: 'absolute', [tail]: 60, bottom: -43}}>
          <path d={tail === 'left' ? 'M 4 0 L 10 44 L 50 0' : 'M 20 0 L 60 44 L 66 0'} fill={K.cream} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={0} y={0} width={70} height={6} fill={K.cream} />
        </svg>
      )}
    </div>
  );
};

const Chair: React.FC<{x: number; y: number; wobble?: number}> = ({x, y, wobble = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${wobble} 0 0)`}>
    <rect x={-80} y={-360} width={26} height={360} rx={8} fill="#8a5a3c" stroke={INK} strokeWidth={6} />
    <rect x={-80} y={-360} width={150} height={30} rx={10} fill="#a06b48" stroke={INK} strokeWidth={6} />
    <rect x={-90} y={-170} width={190} height={34} rx={10} fill="#a06b48" stroke={INK} strokeWidth={6} />
    <rect x={-80} y={-140} width={22} height={140} fill="#8a5a3c" stroke={INK} strokeWidth={6} />
    <rect x={68} y={-140} width={22} height={140} fill="#8a5a3c" stroke={INK} strokeWidth={6} />
  </g>
);

const Floor: React.FC<{y?: number}> = ({y = 1560}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect x={0} y={y} width={1080} height={1920 - y} fill="#141735" />
    <line x1={0} y1={y} x2={1080} y2={y} stroke="#2a3166" strokeWidth={6} />
  </svg>
);

// The big hook headline: large in the hook, then docked as a compact card at the top for the whole video.
const Headline: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [SCENES[1] - 8, SCENES[1] + 4], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: 64 - 30 * k, top: 190 - 110 * k, transform: `scale(${1 - 0.46 * k})`, transformOrigin: 'left top', width: 866 + 88 * k, boxSizing: 'border-box', padding: `${34 * k}px ${44 * k}px ${30 * k}px`, borderRadius: 34, background: `rgba(16,18,42,${0.94 * k})`, border: `${8 * k}px solid ${INK}`}}>
      <Line text="Why some people" size={84} from={0} still />
      <Line text="apologize for" size={84} from={0} still />
      <Line text="everything" size={112} block={K.yellow} from={0} still />
    </div>
  );
};

// ---------- scenes
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const wob = f >= CUE.M1 ? 6 * Math.sin((f - CUE.M1) / 2.2) * Math.exp(-(f - CUE.M1) / 14) : 0;
  return (
    <AbsoluteFill>
      <Background glow={{x: 520, y: 1150, r: 650, color: K.coral, o: 0.22}} />
      <Floor />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Chair x={250} y={1560} wobble={wob} />
        <RigFigure look={MIKA} id="h4" x={640} y={1640} s={1.32} seed={1}
          keys={[{at: 0, pose: 'shrug', e: 'guilty'}]}
          gestures={[{at: CUE.M1 - 4, dur: 16, kind: 'bounce'}]}
          talk={talkFrom(f, CUE.M1, V.M1.mouth)} />
      </svg>
      <Bubble x={90} y={640} w={380} from={0} still tail="left" size={76}>Sorry!</Bubble>
      <Tag text="Sorry count today: 9" color={K.coral} top={96} from={0} still />
    </AbsoluteFill>
  );
};

const ShowBump: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES[1];
  const devX = interpolate(f, [t, t + 18], [790, 700], {...clamp, easing: Easing.out(Easing.quad)});
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.blue, o: 0.18}} />
      <Floor />
      <Tag text="Sorry count: 10" color={K.coral} top={330} from={t} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigFigure look={MIKA} id="sb-m" x={330} y={1660} s={1.18} seed={2}
          keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: t + 18, pose: 'shrug', e: 'guilty'}]}
          gestures={[{at: t + 17, dur: 14, kind: 'bounce'}]} talk={talkFrom(f, CUE.M2, V.M2.mouth)} />
        <g opacity={interpolate(f, [t, t + 6], [0, 1], clamp)}><RigFigure look={DEV} id="sb-d" x={devX} y={1660} s={1.18} seed={3}
          keys={[{at: 0, pose: 'rest', e: 'happy'}, {at: t + 18, e: 'shocked'}, {at: CUE.D1, pose: 'shrug', e: 'curious'}]}
          gestures={[{at: t + 17, dur: 14, kind: 'bounce'}, {at: CUE.D1 + 20, dur: 30, kind: 'shake'}]} talk={talkFrom(f, CUE.D1, V.D1.mouth)} /></g>
      </svg>
      <Bubble x={70} y={560} w={330} from={CUE.M2} tail="left" size={66}>Sorry!</Bubble>
      <Bubble x={420} y={480} w={470} from={CUE.D1} tail="right" size={54}>Wait. I bumped into <span style={{color: K.coral}}>you!</span></Bubble>
    </AbsoluteFill>
  );
};

const ShowText: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES[2];
  const typed = 'Sorry for the late reply!';
  const n = Math.round(interpolate(f, [t + 6, t + 34], [0, typed.length], clamp));
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1000, r: 600, color: K.mute, o: 0.18}} />
      <Tag text="Sorry count: 11" color={K.coral} top={330} from={t} />
      {/* phone */}
      <div style={{position: 'absolute', left: 250, top: 470, width: 500, height: 680, borderRadius: 64, background: '#0b0d1f', border: `10px solid ${K.night3}`}}>
        <div style={{position: 'absolute', left: 26, right: 26, top: 60, bottom: 60, borderRadius: 30, background: '#20264f'}} />
        <div style={{position: 'absolute', left: 50, top: 120, background: '#3a4380', color: K.cream, fontFamily: 'InterSB', fontSize: 40, padding: '16px 24px', borderRadius: 28, maxWidth: 330}}>see you at 7?</div>
        <div style={{position: 'absolute', left: 50, top: 220, fontFamily: 'InterSB', fontSize: 28, color: K.mute}}>2 min ago</div>
        {n > 0 && <div style={{position: 'absolute', right: 50, top: 300, background: K.yellow, color: K.ink, fontFamily: 'InterXB', fontSize: 42, padding: '16px 24px', borderRadius: 28, maxWidth: 360, lineHeight: 1.15}}>{typed.slice(0, n)}</div>}
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigBadge look={MIKA} id="st-m" cx={250} cy={1290} r={150} from={t + 4} seed={4} keys={[{at: 0, e: 'guilty'}]} />
      </svg>
      <div style={{position: 'absolute', left: 440, top: 1200}}>
        <Line text="Nothing" size={64} color={K.cream} from={CUE.N2 + 10} />
        <Line text="went wrong" size={64} block={K.coral} from={CUE.N2 + 22} />
      </div>
    </AbsoluteFill>
  );
};

const NameIt: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES[3];
  const lineY = interpolate(f, [t + 20, t + 50], [1420, 1250], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.coral, o: 0.2}} />
      <Tag text="Psychologists call it" color={K.coral} top={330} from={t} />
      <Stack top={400}>
        <Line text="Your offense" size={118} from={t + 4} />
        <Line text="threshold" size={132} block={K.coral} from={t + 12} />
      </Stack>
      <div style={{position: 'absolute', left: 64, top: 810, width: 860, fontFamily: 'InterSB', fontSize: 46, lineHeight: 1.22, color: K.cream, opacity: interpolate(f, [t + 16, t + 26], [0, 1], clamp)}}>
        The point where something starts to count as <span style={{color: K.yellow}}>“I did something wrong.”</span>
      </div>
      <SourceLine text="Schumann & Ross, 2010 · Psychological Science" top={990} from={t + 24} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {/* a meter: events below the line pass, events above it get a "sorry" */}
        <rect x={140} y={1080} width={220} height={400} rx={24} fill={K.night3} stroke="#5b6aa8" strokeWidth={6} />
        <line x1={110} y1={lineY} x2={390} y2={lineY} stroke={K.coral} strokeWidth={8} strokeDasharray="22 14" />
        <text x={420} y={lineY + 14} fontFamily="InterXB" fontSize={40} fill={K.coral}>← your line</text>
      </svg>
    </AbsoluteFill>
  );
};

// Why: same events, two people. Mika's line sits low, Aaji's high: more things cross Mika's line.
const EVENTS = [
  {label: 'bumped a chair', y: 1280},
  {label: 'slow reply', y: 1150},
  {label: 'asked a question', y: 1020},
  {label: 'spilled tea on someone', y: 880},
];
const Why: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES[4];
  const col = (x: number, lineY: number) => (
    <g>
      <rect x={x - 190} y={800} width={380} height={560} rx={24} fill={K.night3} opacity={0.55} />
      {EVENTS.map((ev, i) => {
        const appear = t + 24 + i * 16;
        const o = interpolate(f, [appear, appear + 8], [0, 1], clamp);
        const over = ev.y < lineY;
        const lit = over && f >= appear + 14;
        return (
          <g key={i} opacity={o}>
            <rect x={x - 170} y={ev.y - 34} width={340} height={64} rx={16} fill={lit ? K.coral : '#3a4380'} />
            <text x={x} y={ev.y + 10} textAnchor="middle" fontFamily="InterXB" fontSize={ev.label.length > 18 ? 25 : 30} fill={lit ? K.ink : K.cream}>{ev.label}</text>
          </g>
        );
      })}
      <line x1={x - 200} y1={lineY} x2={x + 200} y2={lineY} stroke={K.yellow} strokeWidth={8} strokeDasharray="22 14" opacity={interpolate(f, [t + 14, t + 22], [0, 1], clamp)} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.yellow, o: 0.14}} />
      <Tag text="Why it happens" color={K.yellow} top={330} from={t} />
      <Stack top={400}>
        <Line text="Same events." size={92} from={t + 4} />
        <Line text="Lower line." size={92} block={K.yellow} from={t + 40} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {col(270, 1330)}
        {col(700, 950)}
        <RigBadge look={MIKA} id="w-m" cx={270} cy={1418} r={70} from={t + 8} seed={5} keys={[{at: 0, e: 'guilty'}]} />
        <RigBadge look={AAJI} id="w-a" cx={700} cy={1418} r={70} from={t + 8} seed={6} keys={[{at: 0, e: 'neutral'}, {at: t + 90, e: 'happy'}]} />
      </svg>
      <SourceLine text="Illustration of the threshold idea · Schumann & Ross, 2010" top={760} from={t + 30} />
    </AbsoluteFill>
  );
};

const Fix: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES[5];
  const bump = 652;
  const pauseOn = f >= bump + 8 && f < 724;
  const devX = interpolate(f, [bump - 16, bump], [790, 700], {...clamp, easing: Easing.out(Easing.quad)});
  const zoom = f >= bump + 8 ? interpolate(f, [bump + 8, bump + 16], [1, 1.06], clamp) : 1;
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.yellow, o: 0.18}} />
      <Floor />
      <Tag text="The fix · the threshold test" color={K.yellow} top={330} from={t} />
      <div style={{position: 'absolute', left: 64, top: 400, fontFamily: 'InterSB', fontSize: 30, color: K.mute}}>A practical step · not tested in the study</div>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '30% 60%'}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <RigFigure look={MIKA} id="fx-m" x={330} y={1660} s={1.18} seed={7}
            keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: bump, pose: 'shrug', e: 'guilty'}, {at: bump + 12, pose: 'think', e: 'curious'}, {at: CUE.M4 - 4, pose: 'rest', e: 'happy'}]}
            gestures={[{at: bump - 1, dur: 14, kind: 'bounce'}]} talk={talkFrom(f, CUE.M4, V.M4.mouth)} />
          {f >= bump - 16 && (
            <g opacity={interpolate(f, [bump - 16, bump - 10], [0, 1], clamp)}><RigFigure look={DEV} id="fx-d" x={devX} y={1660} s={1.18} seed={8}
              keys={[{at: 0, pose: 'rest', e: 'happy'}, {at: bump, e: 'shocked'}, {at: CUE.M4 + 10, e: 'happy'}]}
              gestures={[{at: bump - 1, dur: 14, kind: 'bounce'}, {at: CUE.M4 + 14, dur: 26, kind: 'nod'}]} /></g>
          )}
        </svg>
        {f >= bump + 2 && f < bump + 12 && <Bubble x={70} y={600} w={300} from={bump + 2} tail="left" size={66}>Sor—</Bubble>}
        {f >= CUE.M4 && <Bubble x={70} y={600} w={430} from={CUE.M4} tail="left" size={62}>Whoa, you okay?</Bubble>}
      </AbsoluteFill>
      {/* the pause: the world dims, the question appears */}
      {pauseOn && <AbsoluteFill style={{background: 'rgba(10,12,30,0.45)'}} />}
      {pauseOn && (
        <>
          <div style={{position: 'absolute', left: 64, top: 470, display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'InterBlack', fontSize: 64, color: K.yellow}}>
            <svg width={52} height={60}><rect x={4} y={4} width={14} height={52} rx={4} fill={K.yellow} /><rect x={32} y={4} width={14} height={52} rx={4} fill={K.yellow} /></svg>
            PAUSE
          </div>
          <Bubble x={64} y={600} w={800} from={bump + 12} tail="left" size={56} think>
            Did I actually do something wrong, <span style={{color: '#5b6aa8'}}>or am I just feeling it?</span>
          </Bubble>
          {f >= 716 && (
            <div style={{position: 'absolute', left: 540, top: 800, transform: `rotate(-8deg) scale(${spring({frame: f - 716, fps: 30, config: {damping: 10}})})`, background: K.coral, color: K.ink, fontFamily: 'InterBlack', fontSize: 72, padding: '8px 26px 2px', borderRadius: 14, border: `6px solid ${INK}`}}>
              NOPE.
            </div>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};

const Evidence: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES[6];
  const grow = interpolate(f, [t + 12, t + 50], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const base = 1300;
  const H = 340;
  const chart = (x0: number, title: string, bars: {v: number; max: number; label: string; c: string; text: string}[], from: number) => {
    const o = interpolate(f, [from, from + 8], [0, 1], clamp);
    return (
      <g opacity={o}>
        <text x={x0} y={base - H - 70} fontFamily="InterXB" fontSize={30} fill={K.cream}>{title}</text>
        <line x1={x0 - 10} y1={base} x2={x0 + 330} y2={base} stroke={K.mute} strokeWidth={4} />
        {bars.map((b, i) => {
          const h = (H * b.v) / b.max * grow;
          const x = x0 + i * 170;
          return (
            <g key={i}>
              <rect x={x} y={base - h} width={140} height={h} rx={14} fill={b.c} />
              <text x={x + 70} y={base - h - 16} textAnchor="middle" fontFamily="InterBlack" fontSize={46} fill={K.cream} opacity={grow}>{b.text}</text>
              <text x={x + 70} y={base + 46} textAnchor="middle" fontFamily="InterXB" fontSize={32} fill={K.mute}>{b.label}</text>
            </g>
          );
        })}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <Background glow={{x: 540, y: 1150, r: 620, color: K.yellow, o: 0.16}} />
      <Tag text="What the study found" color={K.yellow} top={330} from={t} />
      <Stack top={400}>
        <Line text="More sorrys," size={104} from={t + 4} />
        <Line text="same rate." size={118} block={K.yellow} from={CUE.N6 + 22} />
      </Stack>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {chart(90, 'Apologies offered', [
          {v: 217, max: 217, label: 'Women', c: K.coral, text: '217'},
          {v: 158, max: 217, label: 'Men', c: '#5b6aa8', text: '158'},
        ], t + 8)}
        {chart(550, 'Offenses apologized for', [
          {v: 81.3, max: 100, label: 'Women', c: K.coral, text: '81%'},
          {v: 80.6, max: 100, label: 'Men', c: '#5b6aa8', text: '81%'},
        ], CUE.N6 + 18)}
        <text x={900} y={base + 96} textAnchor="end" fontFamily="InterSB" fontSize={28} fill={K.mute}>(illustration)</text>
      </svg>
      <SourceLine text="Schumann & Ross, 2010 · Psychological Science · 12-day diary study, 66 students" top={1425} from={t + 20} />
    </AbsoluteFill>
  );
};

const Closer: React.FC = () => {
  const f = useCurrentFrame();
  const t = SCENES[7];
  const devX = interpolate(f, [t, t + 16], [790, 700], {...clamp, easing: Easing.out(Easing.quad)});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #ffcf8a 0%, #ff9f7a 60%, #7a5aa8 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <rect x={0} y={1560} width={1080} height={360} fill="#7a5aa8" />
      </svg>
      <div style={{position: 'absolute', left: 64, top: 330}}>
        <Line text="Sorry when" size={104} color={K.ink} from={t + 4} />
        <Line text="it counts." size={118} block={K.cream} from={CUE.M5} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <RigFigure look={MIKA} id="cl-m" x={330} y={1660} s={1.18} seed={9}
          keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: t + 16, e: 'shocked'}, {at: CUE.M5 - 4, pose: 'rest', e: 'happy'}]}
          gestures={[{at: t + 15, dur: 14, kind: 'bounce'}, {at: CUE.M5, dur: 30, kind: 'bounce'}, {at: CUE.M5 + 20, dur: 36, kind: 'tilt'}]} talk={talkFrom(f, CUE.M5, V.M5.mouth)} />
        <g opacity={interpolate(f, [t, t + 6], [0, 1], clamp)}><RigFigure look={DEV} id="cl-d" x={devX} y={1660} s={1.18} seed={10}
          keys={[{at: 0, pose: 'rest', e: 'happy'}, {at: t + 16, pose: 'shrug', e: 'guilty'}, {at: CUE.M5 + 6, pose: 'rest', e: 'happy'}]}
          gestures={[{at: t + 15, dur: 14, kind: 'bounce'}, {at: CUE.M5 + 8, dur: 30, kind: 'nod'}]} talk={talkFrom(f, CUE.D2, V.D2.mouth)} /></g>
      </svg>
      <Bubble x={430} y={640} w={400} from={CUE.D2} tail="right" size={60}>Oops, sorry!</Bubble>
      <Bubble x={70} y={760} w={380} from={CUE.M5} tail="left" size={60}>You’re fine!</Bubble>
      {f === S04_DURATION - 1 && <AbsoluteFill style={{background: '#fffaf0'}} />}
    </AbsoluteFill>
  );
};

const SCENE_COMPONENTS = [Hook, ShowBump, ShowText, NameIt, Why, Fix, Evidence, Closer];

const Frame: React.FC = () => {
  const f = useCurrentFrame();
  const i = SCENES.reduce((acc, s, k) => (f >= s ? k : acc), 0);
  const Scene = SCENE_COMPONENTS[i];
  const punch = i === 0 ? 1 : interpolate(f - SCENES[i], [0, 7], [1.06, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: K.night1}}>
      <AbsoluteFill style={{transform: `scale(${punch})`}}>
        <Scene />
      </AbsoluteFill>
      <Headline />
    </AbsoluteFill>
  );
};

export const S04Apology: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {f < HOLD ? <Freeze frame={0}><Frame /></Freeze> : <Frame />}
      <Audio src={staticFile('music/s04-bed.wav')} volume={0.15} />
      {Object.entries(CUE).map(([id, at]) => (
        <Sequence key={id} from={at} layout="none"><Audio src={staticFile(`vo/${DIR[id] ?? 's04'}/${id}.wav`)} /></Sequence>
      ))}
      {SCENES.slice(1).map((s) => (
        <Sequence key={'c' + s} from={s - 3} layout="none"><Audio src={staticFile('sfx/swish.wav')} /></Sequence>
      ))}
      {[SCENES[1] + 17, 652, SCENES[7] + 15].map((t) => (
        <Sequence key={'b' + t} from={t} layout="none"><Audio src={staticFile('sfx/thud.wav')} volume={0.45} /></Sequence>
      ))}
      <Sequence from={CUE.M1 - 2} layout="none"><Audio src={staticFile('sfx/bonk.wav')} volume={0.35} /></Sequence>
      <Sequence from={SCENES[2] + 6} layout="none"><Audio src={staticFile('sfx/ticks.wav')} volume={0.35} /></Sequence>
      <Sequence from={660} layout="none"><Audio src={staticFile('sfx/clack.wav')} volume={0.5} /></Sequence>
      <Sequence from={716} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
      <Sequence from={CUE.N6 + 22} layout="none"><Audio src={staticFile('sfx/ding.wav')} volume={0.35} /></Sequence>
      {[SCENES[3] + 12, SCENES[4] + 40].map((t) => (
        <Sequence key={'p' + t} from={t} layout="none"><Audio src={staticFile('sfx/pop.wav')} volume={0.45} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
