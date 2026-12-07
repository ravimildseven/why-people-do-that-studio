import React from 'react';
import {INK} from '../kit/Person';

// Sets and props for P02 "The Shower Bucket", drawn in world pixels on a 1080×1920 canvas (the camera
// transforms them). Warm morning light; no text in any set. Floor line of the bathroom is y = FLOOR.

const o = (w = 6) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});
export const FLOOR = 1500;
export const HEAD = {x: 540, y: 560}; // showerhead face (where the water leaves)
export const DRAIN = {x: 540, y: 1640};
export const WATER = '#8fd0ff';
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------------------------------------------------------------- bucket (feet at 0,0; ~240 tall)
export const Bucket: React.FC<{fill?: number; colour?: string; t?: number; tilt?: number; ripple?: boolean}> = ({fill = 0, colour = '#d9483b', t = 0, tilt = 0, ripple = true}) => {
  const dark = colour === '#d9483b' ? '#a8322a' : '#1f7a74';
  const lvl = Math.max(0, Math.min(1, fill));
  return (
    <g transform={`rotate(${tilt} 0 0)`}>
      <path d="M -130 -240 L 130 -240 L 104 0 L -104 0 Z" fill={colour} {...o()} />
      <path d="M -118 -200 L 118 -200" stroke={dark} strokeWidth={10} />
      <path d="M -112 -150 L 112 -150" stroke={dark} strokeOpacity={0.5} strokeWidth={6} />
      <path d="M 70 -230 L 60 -20" stroke="#ffffff" strokeOpacity={0.3} strokeWidth={14} strokeLinecap="round" />
      {/* opening seen slightly from above: inside wall, then the water surface rising with fill */}
      <ellipse cx={0} cy={-240} rx={134} ry={30} fill={dark} {...o()} />
      {lvl > 0.01 && (
        <g>
          <ellipse cx={0} cy={-240 + 8 * (1 - lvl)} rx={124 - 4 * (1 - lvl)} ry={24 - 10 * (1 - lvl)} fill={WATER} opacity={0.55 + 0.45 * lvl} />
          {ripple && [0, 1].map((i) => {
            const k = ((t / 18 + i * 0.5) % 1);
            return <ellipse key={i} cx={0} cy={-240 + 8 * (1 - lvl)} rx={20 + 90 * k} ry={4 + 14 * k} fill="none" stroke="#ffffff" strokeWidth={4} opacity={(1 - k) * 0.8 * lvl} />;
          })}
        </g>
      )}
      {/* handle */}
      <path d="M -128 -236 Q 0 -360 128 -236" fill="none" {...o(7)} />
    </g>
  );
};

// ---------------------------------------------------------------- falling water + steam
// a cone of falling streaks from the showerhead down to yEnd; splash at the bottom
export const Stream: React.FC<{t: number; yEnd: number; on?: number; hot?: number; x?: number}> = ({t, yEnd, on = 1, hot = 0, x = HEAD.x}) => {
  if (on <= 0) return null;
  const len = yEnd - HEAD.y;
  const top = HEAD.y + 10;
  const reach = top + len * Math.min(1, on); // water front while it starts
  const colour = hot > 0.5 ? '#bfe6ff' : '#4aa8e8';
  return (
    <g>
      {Array.from({length: 26}).map((_, i) => {
        const lane = (i % 13) / 12 - 0.5;
        const sp = 0.9 + rnd(i) * 0.4;
        const y = top + ((t * 38 * sp + rnd(i + 9) * len) % len);
        const spread = 0.35 + 0.65 * ((y - top) / len);
        const xx = x + lane * 120 * spread + (rnd(i + 3) - 0.5) * 10;
        const y2 = Math.min(y + 70, reach);
        if (y > reach) return null;
        return <line key={i} x1={xx} y1={y} x2={xx + lane * 6} y2={y2} stroke={colour} strokeWidth={9} strokeLinecap="round" opacity={0.95} />;
      })}
      {on >= 1 && [0, 1, 2, 3, 4, 5].map((i) => {
        const k = ((t / 9 + i / 6) % 1);
        const side = i % 2 ? 1 : -1;
        return <circle key={'s' + i} cx={x + side * (30 + 70 * k)} cy={yEnd - 40 * Math.sin(Math.PI * k)} r={7 * (1 - k) + 2} fill={colour} opacity={1 - k} />;
      })}
      {hot > 0 && <Steam x={x} y={yEnd - 120} t={t} k={hot} />}
    </g>
  );
};

export const Steam: React.FC<{x: number; y: number; t: number; k: number}> = ({x, y, t, k}) => (
  <g opacity={0.75 * k}>
    {Array.from({length: 7}).map((_, i) => {
      const q = ((t / 50 + i / 7) % 1);
      return <circle key={i} cx={x + (rnd(i) - 0.5) * 260 + Math.sin(t / 14 + i) * 20} cy={y - q * 520} r={40 + 50 * q} fill="#ffffff" opacity={Math.sin(Math.PI * q) * 0.55} />;
    })}
  </g>
);

// water swirling into the drain (arrows spiralling in)
export const DrainSwirl: React.FC<{t: number; k?: number; x?: number; y?: number}> = ({t, k = 1, x = DRAIN.x, y = DRAIN.y}) => (
  <g opacity={k}>
    <ellipse cx={x} cy={y} rx={150} ry={34} fill={WATER} opacity={0.45} />
    {[0, 1, 2].map((i) => {
      const a = t / 6 + (i * Math.PI * 2) / 3;
      return <path key={i} d={`M ${x + Math.cos(a) * 130} ${y + Math.sin(a) * 28} Q ${x + Math.cos(a + 1) * 80} ${y + Math.sin(a + 1) * 20} ${x + Math.cos(a + 2) * 30} ${y + Math.sin(a + 2) * 8}`} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" />;
    })}
  </g>
);

// ---------------------------------------------------------------- bathroom
export type BathProps = {id: string; t: number; tap?: number; water?: number; hot?: number; yEnd?: number; swirl?: number; children?: React.ReactNode};
export const Bathroom: React.FC<BathProps> = ({id, t, tap = 0, water = 0, hot = 0, yEnd = DRAIN.y - 10, swirl = 0, children}) => (
  <g>
    <defs>
      <linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#d7ece8" />
        <stop offset={1} stopColor="#bcd9d4" />
      </linearGradient>
      <pattern id={id + 't'} width={120} height={120} patternUnits="userSpaceOnUse">
        <rect width={120} height={120} fill="none" stroke="#9cbdb7" strokeWidth={4} />
      </pattern>
      <pattern id={id + 'f'} width={140} height={70} patternUnits="userSpaceOnUse">
        <rect width={140} height={70} fill="#8fa8b5" stroke="#6f8794" strokeWidth={4} />
      </pattern>
    </defs>
    <rect x={-500} y={-300} width={2080} height={FLOOR + 300} fill={`url(#${id}w)`} />
    <rect x={-500} y={-300} width={2080} height={FLOOR + 300} fill={`url(#${id}t)`} />
    {/* shower alcove: a darker tile band behind the stream */}
    <rect x={250} y={260} width={580} height={FLOOR - 260} fill="#a9d0cb" opacity={0.6} />
    {/* frosted window with morning sun */}
    <g transform="translate(-60 180)">
      <rect x={0} y={0} width={240} height={300} rx={12} fill="#fff1cf" {...o(10)} />
      <line x1={120} y1={0} x2={120} y2={300} {...o(7)} />
      <path d="M 20 280 L 110 30" stroke="#ffffff" strokeWidth={16} opacity={0.6} />
    </g>
    {/* towel rail with a plum towel (Aaji's) */}
    <g transform="translate(940 720)">
      <rect x={0} y={0} width={300} height={18} rx={9} fill="#c9d1d8" {...o(5)} />
      <path d="M 40 10 L 40 330 Q 120 350 200 330 L 200 10 Z" fill="#8e4a7d" {...o()} />
      <path d="M 40 270 L 200 270" stroke="#6e3460" strokeWidth={10} />
    </g>
    {/* wall pipe + showerhead */}
    <path d={`M 700 260 L 700 420 Q 700 460 660 460 L ${HEAD.x + 40} 460`} fill="none" stroke="#c9d1d8" strokeWidth={30} strokeLinecap="round" />
    <path d={`M 700 260 L 700 420 Q 700 460 660 460 L ${HEAD.x + 40} 460`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    <path d={`M ${HEAD.x - 80} ${HEAD.y} L ${HEAD.x + 80} ${HEAD.y} L ${HEAD.x + 40} ${HEAD.y - 90} L ${HEAD.x - 40} ${HEAD.y - 90} Z`} fill="#dfe5ea" {...o()} />
    {Array.from({length: 5}).map((_, i) => <circle key={i} cx={HEAD.x - 52 + i * 26} cy={HEAD.y - 8} r={5} fill={INK} opacity={0.5} />)}
    {/* mixer: round plate + lever that turns with `tap` (0 off → 1 on) */}
    <g transform="translate(760 960)">
      <circle r={70} fill="#dfe5ea" {...o()} />
      <g transform={`rotate(${-70 * tap})`}>
        <rect x={-14} y={-110} width={28} height={110} rx={14} fill="#c9d1d8" {...o(5)} />
      </g>
      <circle r={20} fill="#ffffff" {...o(4)} />
      <circle cx={-34} cy={44} r={9} fill="#5b9bd5" />
      <circle cx={34} cy={44} r={9} fill="#e0603f" />
    </g>
    {/* floor */}
    <rect x={-500} y={FLOOR} width={2080} height={900} fill={`url(#${id}f)`} />
    <rect x={-500} y={FLOOR} width={2080} height={14} fill="#6f8794" />
    <ellipse cx={DRAIN.x} cy={DRAIN.y} rx={56} ry={14} fill="#c9d1d8" {...o(5)} />
    {[-30, -10, 10, 30].map((d) => <line key={d} x1={DRAIN.x + d} y1={DRAIN.y - 8} x2={DRAIN.x + d} y2={DRAIN.y + 8} {...o(3)} />)}
    {swirl > 0 && <DrainSwirl t={t} k={swirl} />}
    {children}
    <Stream t={t} yEnd={yEnd} on={water} hot={hot} />
  </g>
);

// ---------------------------------------------------------------- hallway with the bathroom door
export const Hall: React.FC<{id: string; t: number; door?: number; sound?: number}> = ({id, t, door = 0, sound = 0}) => (
  <g>
    <rect x={-500} y={-300} width={2080} height={FLOOR + 300} fill="#e8c9a0" />
    <rect x={-500} y={1300} width={2080} height={200} fill="#dcb98c" />
    <rect x={-500} y={1290} width={2080} height={16} fill="#b98f62" />
    {/* blank framed picture and a lamp glow */}
    <rect x={40} y={420} width={260} height={200} rx={8} fill="#9cc7b8" {...o(8)} />
    <path d="M 60 600 L 140 500 L 200 560 L 240 520 L 280 600 Z" fill="#5f9a7a" />
    <circle cx={230} cy={470} r={22} fill="#ffe7a6" />
    {/* bathroom door (right); opens a crack with blue light */}
    <rect x={560} y={300} width={300} height={FLOOR - 300} fill="#bfe2f5" {...o(8)} />
    <g transform={`translate(560 300) skewY(${door * 8}) scale(${1 - 0.5 * door} 1)`}>
      <rect x={0} y={0} width={300} height={FLOOR - 300} fill="#a8724a" {...o(8)} />
      <rect x={40} y={60} width={220} height={420} rx={8} fill="none" {...o(5)} opacity={0.5} />
      <rect x={40} y={560} width={220} height={520} rx={8} fill="none" {...o(5)} opacity={0.5} />
      <circle cx={262} cy={640} r={14} fill="#e3c06a" {...o(4)} />
    </g>
    {/* the sound of running water: arcs from the door */}
    {sound > 0 && [0, 1, 2].map((i) => {
      const k = ((t / 20 + i / 3) % 1);
      return <path key={i} d={`M ${520 - 60 * k} ${700 - 120 - 60 * k} Q ${470 - 110 * k} 700 ${520 - 60 * k} ${700 + 120 + 60 * k}`} fill="none" stroke={WATER} strokeWidth={12} strokeLinecap="round" opacity={(1 - k) * sound} />;
    })}
    <rect x={-500} y={FLOOR} width={2080} height={900} fill="#b07a52" />
    {Array.from({length: 12}).map((_, i) => <line key={i} x1={-500 + i * 200} y1={FLOOR} x2={-500 + i * 200} y2={FLOOR + 900} stroke="#8d5d3d" strokeWidth={5} />)}
    <rect x={-500} y={FLOOR} width={2080} height={14} fill="#7a4b33" />
  </g>
);

// ---------------------------------------------------------------- balcony with potted plants
export const Plant: React.FC<{kind: 'curry' | 'money' | 'hibiscus'; s?: number; wet?: number}> = ({kind, s = 1, wet = 0}) => (
  <g transform={`scale(${s})`}>
    {kind === 'curry' && Array.from({length: 7}).map((_, i) => {
      const a = -60 + i * 20;
      return (
        <g key={i} transform={`rotate(${a} 0 -170)`}>
          <line x1={0} y1={-170} x2={0} y2={-380} stroke="#3f6b34" strokeWidth={8} />
          {[0, 1, 2, 3].map((j) => <ellipse key={j} cx={j % 2 ? 22 : -22} cy={-210 - j * 42} rx={24} ry={12} fill="#4f8a3a" {...o(3)} transform={`rotate(${j % 2 ? -30 : 30} ${j % 2 ? 22 : -22} ${-210 - j * 42})`} />)}
        </g>
      );
    })}
    {kind === 'money' && [[-80, -250], [0, -300], [80, -240], [-40, -200], [50, -190]].map(([x, y], i) => (
      <path key={i} d={`M ${x} ${y} q 40 -50 0 -90 q -40 40 0 90 Z`} fill="#62a64a" {...o(4)} />
    ))}
    {kind === 'hibiscus' && (
      <g>
        {[[-60, -240], [40, -290], [70, -210], [-20, -320]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={46} ry={28} fill="#4d8a3f" {...o(4)} />)}
        {[[-30, -270], [60, -250]].map(([x, y], i) => (
          <g key={'f' + i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-20} rx={16} ry={24} fill="#e6394f" {...o(3)} transform={`rotate(${r})`} />)}
            <circle r={8} fill="#ffd166" />
          </g>
        ))}
      </g>
    )}
    {/* clay pot */}
    <path d="M -110 -170 L 110 -170 L 84 0 L -84 0 Z" fill="#c4643c" {...o()} />
    <rect x={-122} y={-200} width={244} height={36} rx={8} fill="#d47a4f" {...o()} />
    <ellipse cx={0} cy={-196} rx={104} ry={10} fill={wet > 0 ? '#3e2a1c' : '#6b4a2f'} />
  </g>
);

export const Balcony: React.FC<{id: string; t: number; wet?: number}> = ({id, t, wet = 0}) => (
  <g>
    <defs>
      <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#8fd0f0" />
        <stop offset={1} stopColor="#ffe6b8" />
      </linearGradient>
    </defs>
    <rect x={-500} y={-300} width={2080} height={2600} fill={`url(#${id}s)`} />
    <circle cx={180} cy={320} r={90} fill="#fff4c2" />
    {/* coconut palms and a Mangalore-tile roof beyond */}
    <path d="M 760 1000 Q 790 600 820 360" fill="none" stroke="#7a5a3a" strokeWidth={26} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 820 360 q ${-160 + i * 80} ${-40 + Math.abs(i - 2) * 30} ${-260 + i * 130} ${80 + Math.abs(i - 2) * 40}`} fill="none" stroke="#3f7a3a" strokeWidth={22} strokeLinecap="round" />)}
    <path d="M -100 1050 L 200 880 L 520 1050 Z" fill="#c0573a" {...o()} />
    {/* parapet + railing */}
    <rect x={-500} y={1160} width={2080} height={60} fill="#e9d8bf" {...o()} />
    {Array.from({length: 22}).map((_, i) => <rect key={i} x={-480 + i * 100} y={1220} width={22} height={280} fill="#5c6a73" />)}
    <rect x={-500} y={FLOOR} width={2080} height={900} fill="#c98f62" />
    <rect x={-500} y={FLOOR} width={2080} height={14} fill="#8d5d3d" />
    <g transform="translate(160 1560)"><Plant kind="curry" s={1.05} wet={wet} /></g>
    <g transform="translate(470 1580)"><Plant kind="hibiscus" s={1.1} wet={wet} /></g>
    <g transform="translate(770 1560)"><Plant kind="money" s={1} wet={wet} /></g>
  </g>
);

// ---------------------------------------------------------------- the signature cutaway
// A slice through the building: solar water heater on the roof, one long pipe down to the shower.
// `hot` (0..1) = how far the hot water front has come down the pipe; the cold water ahead of it pours
// out of the showerhead straight into the drain.
const CF = 1180; // cutaway bathroom floor
const PIPE: [number, number][] = [[800, 420], [860, 420], [860, 760], [600, 760], [600, 880]];
const pipeLen = PIPE.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - PIPE[i][0], p[1] - PIPE[i][1]), 0);
const pipeD = 'M ' + PIPE.map((p) => p.join(' ')).join(' L ');
export const Cutaway: React.FC<{id: string; t: number; hot: number; flow?: number}> = ({id, t, hot, flow = 1}) => (
  <g>
    <rect x={-500} y={-300} width={2080} height={2600} fill="#24406a" />
    {/* roof */}
    <rect x={-500} y={560} width={2080} height={40} fill="#c0573a" {...o()} />
    {/* solar heater: tilted panel + tank */}
    <g transform="translate(520 560)">
      <path d="M -240 0 L -120 -200 L 140 -200 L 20 0 Z" fill="#2f5d8c" {...o()} />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-216 + i * 48} y1={-8} x2={-96 + i * 48} y2={-192} stroke="#9fd3ff" strokeWidth={4} opacity={0.6} />)}
      <rect x={150} y={-250} width={200} height={110} rx={55} fill="#dfe5ea" {...o()} />
      <rect x={180} y={-140} width={14} height={140} fill="#9aa6ae" />
      <rect x={300} y={-140} width={14} height={140} fill="#9aa6ae" />
    </g>
    <circle cx={160} cy={220} r={70} fill="#ffd166" opacity={0.9} />
    {/* the bathroom slice */}
    <rect x={180} y={800} width={720} height={CF - 800} fill="#bcd9d4" {...o()} />
    <rect x={180} y={CF} width={720} height={36} fill="#8fa8b5" {...o()} />
    <ellipse cx={540} cy={CF + 4} rx={56} ry={12} fill="#c9d1d8" {...o(5)} />
    {/* drain pipe down to the sewer, cold water flowing away in it */}
    <path d={`M 540 ${CF + 16} L 540 1900`} stroke={INK} strokeWidth={40} />
    <path d={`M 540 ${CF + 16} L 540 1900`} stroke={hot >= 1 ? '#ffb38a' : '#6fb8f0'} strokeWidth={26} />
    {flow > 0 && Array.from({length: 6}).map((_, i) => {
      const y = CF + 40 + ((t * 9 + i * 120) % 720);
      return <path key={'d' + i} d="M -9 -8 L 0 6 L 9 -8" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" transform={`translate(540 ${y})`} />;
    })}
    {/* the pipe: cold water everywhere, the hot front advancing from the heater */}
    <path d={pipeD} fill="none" stroke={INK} strokeWidth={46} strokeLinejoin="round" />
    <path d={pipeD} fill="none" stroke="#6fb8f0" strokeWidth={32} strokeLinejoin="round" />
    <path d={pipeD} fill="none" stroke="#ff7a3d" strokeWidth={32} strokeLinejoin="round" strokeDasharray={`${hot * pipeLen} ${pipeLen * 2}`} />
    {flow > 0 && Array.from({length: 9}).map((_, i) => {
      const d = ((t * 7 + (i * pipeLen) / 9) % pipeLen);
      let acc = 0;
      for (let s = 1; s < PIPE.length; s++) {
        const [x0, y0] = PIPE[s - 1];
        const [x1, y1] = PIPE[s];
        const L = Math.hypot(x1 - x0, y1 - y0);
        if (d <= acc + L) {
          const q = (d - acc) / L;
          const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
          return <path key={i} d="M -8 -9 L 6 0 L -8 9" fill="none" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" transform={`translate(${x0 + (x1 - x0) * q} ${y0 + (y1 - y0) * q}) rotate(${ang})`} opacity={0.9} />;
        }
        acc += L;
      }
      return null;
    })}
    {/* showerhead + the water leaving it into the drain */}
    <path d="M 480 940 L 600 940 L 570 880 L 510 880 Z" fill="#dfe5ea" {...o(5)} />
    {flow > 0 && Array.from({length: 12}).map((_, i) => {
      const len = CF - 950;
      const y = 950 + ((t * 30 + i * 21) % len);
      const lane = (i % 6) / 5 - 0.5;
      const xx = 540 + lane * 100 * (0.4 + (y - 950) / len);
      const c = hot >= 1 ? '#ffb38a' : '#4aa8e8';
      return <line key={'w' + i} x1={xx} y1={y} x2={xx} y2={Math.min(y + 40, CF)} stroke={c} strokeWidth={8} strokeLinecap="round" />;
    })}
    {flow > 0 && hot < 1 && <DrainSwirl t={t} x={540} y={CF + 4} k={0.9} />}
  </g>
);

// ---------------------------------------------------------------- small inserts and icons
export const Mug: React.FC<{tilt: number}> = ({tilt}) => (
  <g transform={`rotate(${tilt})`}>
    <path d="M -60 -70 L 60 -70 L 50 60 L -50 60 Z" fill="#d7a340" {...o()} />
    <path d="M 60 -40 Q 110 -20 60 30" fill="none" {...o(8)} />
    <ellipse cx={0} cy={-70} rx={60} ry={14} fill="#b9862c" {...o(5)} />
  </g>
);

export const Mop: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 0)`}>
    <line x1={60} y1={-700} x2={0} y2={-40} stroke="#c4643c" strokeWidth={22} strokeLinecap="round" />
    <path d="M -120 -40 L 120 -40 L 140 0 L -140 0 Z" fill="#ffffff" {...o()} />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={-120 + i * 30} y1={-36} x2={-126 + i * 31} y2={-4} stroke={INK} strokeWidth={3} opacity={0.35} />)}
  </g>
);

export const Toilet: React.FC = () => (
  <g>
    <rect x={-150} y={-560} width={300} height={200} rx={20} fill="#ffffff" {...o()} />
    <path d="M -190 -340 L 190 -340 Q 190 -160 60 -120 L 70 0 L -70 0 L -60 -120 Q -190 -160 -190 -340 Z" fill="#ffffff" {...o()} />
    <ellipse cx={0} cy={-340} rx={190} ry={36} fill="#e8eef2" {...o()} />
    <ellipse cx={0} cy={-336} rx={130} ry={20} fill={WATER} opacity={0.7} />
  </g>
);

export const Tick: React.FC<{ok: boolean; s?: number}> = ({ok, s = 1}) => (
  <g transform={`scale(${s})`}>
    <circle r={46} fill={ok ? '#3fae6a' : '#e5484d'} {...o(6)} />
    {ok ? <path d="M -22 2 L -6 18 L 24 -16" fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />}
  </g>
);

export const Glass: React.FC = () => (
  <g>
    <path d="M -80 -260 L 80 -260 L 62 0 L -62 0 Z" fill="#e8f6ff" {...o()} />
    <path d="M -72 -150 L 72 -150 L 62 0 L -62 0 Z" fill={WATER} opacity={0.8} />
  </g>
);
