import React from 'react';
import {INK} from '../kit/Person';
import {Cam, V3, project} from '../three/kit';
import type {P2} from './Lint';

// P08 props, drawn in 2D and pinned to 3D points: gift cards (own designs, no lettering, no brands), banknotes, phone,
// wallet, calendar, countdown clock, tea cup.
export type CardKind = 'xmas' | 'star' | 'leaf' | 'sun';
const COL: Record<CardKind, [string, string]> = {xmas: ['#cf3f45', '#a82c36'], star: ['#4f7fb0', '#3a6391'], leaf: ['#4f9a6a', '#3a7a52'], sun: ['#7a4f78', '#5c3a5a']};
const GOLD = '#f2b632';

// 200 × 126 around the origin
export const CardFace: React.FC<{kind: CardKind; dusty?: number}> = ({kind, dusty = 0}) => {
  const [a, b] = COL[kind];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <rect x={-100} y={-63} width={200} height={126} rx={14} fill={a} stroke={INK} strokeWidth={7} />
      <path d="M -96 30 Q -20 4 96 40 L 96 49 Q 96 59 86 59 L -86 59 Q -96 59 -96 49 Z" fill={b} />
      {kind === 'xmas' && (
        <g>
          <rect x={-58} y={-59.5} width={20} height={119} fill={GOLD} />
          <rect x={-96.5} y={-12} width={193} height={20} fill={GOLD} />
          <path d="M -48 -2 Q -92 -44 -84 -8 Q -80 14 -48 -2 Q -4 -44 -12 -8 Q -16 14 -48 -2 Z" fill="#ffd76a" stroke={INK} strokeWidth={5} />
          <circle cx={-48} cy={-2} r={9} fill="#ffd76a" stroke={INK} strokeWidth={5} />
        </g>
      )}
      {kind === 'star' && <path d="M 0 -42 L 12 -14 L 42 -12 L 18 7 L 27 37 L 0 20 L -27 37 L -18 7 L -42 -12 L -12 -14 Z" fill="#dfe9f5" stroke={INK} strokeWidth={5} />}
      {kind === 'leaf' && <g><path d="M -44 26 Q -50 -34 40 -38 Q 44 34 -44 26 Z" fill="#cfe8c4" stroke={INK} strokeWidth={5} /><path d="M -52 34 Q -20 6 24 -22" fill="none" stroke={INK} strokeWidth={5} /></g>}
      {kind === 'sun' && <g><circle r={20} fill={GOLD} stroke={INK} strokeWidth={5} />{Array.from({length: 8}).map((_, i) => <line key={i} x1={Math.cos(i * 0.785) * 29} y1={Math.sin(i * 0.785) * 29} x2={Math.cos(i * 0.785) * 42} y2={Math.sin(i * 0.785) * 42} stroke={GOLD} strokeWidth={8} />)}</g>}
      <path d="M -84 -48 L -30 -48" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={6} />
      {dusty > 0 && <g opacity={dusty}><rect x={-96} y={-59} width={192} height={118} rx={11} fill="#cfc8b8" opacity={0.42} />{[[-60, 36, 13], [44, -34, 16], [70, 30, 10], [-20, -44, 9], [12, 44, 11]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#e4dfd2" opacity={0.7} />)}</g>}
    </g>
  );
};
export const Card2: React.FC<{at: P2; w: number; rot?: number; kind: CardKind; dusty?: number}> = ({at, w, rot = 0, kind, dusty}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${w / 200})`}><CardFace kind={kind} dusty={dusty} /></g>
);
// a card in the room: centre p, width w (m), tip = 0 upright facing the camera … 1 lying flat, rot = spin in its own plane
export const Card3: React.FC<{c: Cam; p: V3; w: number; tip?: number; rot?: number; kind: CardKind}> = ({c, p, w, tip = 0, rot = 0, kind}) => {
  const t = (tip * Math.PI) / 2, r = (rot * Math.PI) / 180, h = w * 0.63;
  const pt = (x: number, y: number): P2 => {
    const u = x * Math.cos(r) - y * Math.sin(r), v = x * Math.sin(r) + y * Math.cos(r);
    const q = project([p[0] + u, p[1] + v * Math.cos(t), p[2] - v * Math.sin(t)], c);
    return [q.x, q.y];
  };
  const TL = pt(-w / 2, h / 2), TR = pt(w / 2, h / 2), BL = pt(-w / 2, -h / 2);
  const a = (TR[0] - TL[0]) / 200, b = (TR[1] - TL[1]) / 200, cc = (BL[0] - TL[0]) / 126, d = (BL[1] - TL[1]) / 126;
  return <g transform={`matrix(${a} ${b} ${cc} ${d} ${TL[0] + 100 * a + 63 * cc} ${TL[1] + 100 * b + 63 * d})`}><CardFace kind={kind} /></g>;
};

export const Note: React.FC<{at: P2; w: number; rot?: number; o?: number}> = ({at, w, rot = 0, o = 1}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${w / 200})`} opacity={o} strokeLinejoin="round">
    <rect x={-100} y={-48} width={200} height={96} rx={8} fill="#7cc48f" stroke={INK} strokeWidth={8} />
    <rect x={-84} y={-33} width={168} height={66} rx={6} fill="none" stroke="#3f8a58" strokeWidth={5} />
    <circle r={25} fill="#dff3df" stroke="#3f8a58" strokeWidth={5} />
    <path d="M 10 -11 Q 0 -18 -8 -11 Q -13 -3 0 0 Q 13 4 8 12 Q 0 18 -10 11 M 0 -20 L 0 20" fill="none" stroke="#2f6f45" strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const Phone: React.FC<{at: P2; h: number; rot?: number; id: string; back?: boolean; children?: React.ReactNode}> = ({at, h, rot = 0, id, back, children}) => (
  // 300 × 600 around the origin
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${h / 600})`}>
    <rect x={-150} y={-300} width={300} height={600} rx={40} fill={back ? '#3d4a5c' : '#20232b'} stroke={INK} strokeWidth={9} />
    {back ? <g><rect x={-122} y={-272} width={92} height={92} rx={24} fill="#2c3644" stroke={INK} strokeWidth={6} /><circle cx={-76} cy={-226} r={25} fill="#7f93ad" stroke={INK} strokeWidth={6} /></g> : (
      <g>
        <clipPath id={id}><rect x={-130} y={-276} width={260} height={552} rx={24} /></clipPath>
        <g clipPath={`url(#${id})`}><rect x={-130} y={-276} width={260} height={552} fill="#eef5fb" />{children}</g>
      </g>
    )}
  </g>
);

// back + pocket are drawn separately so a card can slide between them; 640 × 420 around the origin
export const WalletBack: React.FC = () => (
  <g strokeLinejoin="round">
    <rect x={-320} y={-190} width={640} height={400} rx={38} fill="#6b4229" stroke={INK} strokeWidth={10} />
    {[['#c3cacd', -150], ['#e9dcc3', -112]].map(([c, y], i) => <rect key={i} x={-250 + i * 14} y={(y as number) - 96} width={500 - i * 28} height={200} rx={20} fill={c as string} stroke={INK} strokeWidth={8} />)}
  </g>
);
export const WalletFront: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M -320 20 Q -160 52 0 52 Q 160 52 320 20 L 320 172 Q 320 210 282 210 L -282 210 Q -320 210 -320 172 Z" fill="#8a5636" stroke={INK} strokeWidth={10} />
    <path d="M -296 52 Q -150 80 0 80 Q 150 80 296 52 M -294 184 L 294 184" fill="none" stroke="#c99a6b" strokeWidth={5} strokeDasharray="16 13" />
  </g>
);

// JANUARY, no year and no weekdays (evergreen); the ring draws itself around one day. 760 × 800 around the origin
export const CAL_DAY: P2 = [0, 80];
export const Calendar: React.FC<{ring: number}> = ({ring}) => (
  <g strokeLinejoin="round">
    <rect x={-380} y={-400} width={760} height={800} rx={26} fill="#fbf6ea" stroke={INK} strokeWidth={10} />
    <path d="M -380 -240 L 380 -240 L 380 -374 Q 380 -400 354 -400 L -354 -400 Q -380 -400 -380 -374 Z" fill="#cf3f45" stroke={INK} strokeWidth={10} />
    {[-220, 220].map((x) => <rect key={x} x={x - 13} y={-440} width={26} height={80} rx={13} fill="#c3cacd" stroke={INK} strokeWidth={8} />)}
    <text x={0} y={-292} textAnchor="middle" fontFamily="InterBlack" fontSize={92} fill="#ffffff" letterSpacing={2}>JANUARY</text>
    {Array.from({length: 31}).map((_, i) => {
      const x = ((i % 7) - 3) * 100, y = -160 + Math.floor(i / 7) * 120;
      return <text key={i} x={x} y={y + 19} textAnchor="middle" fontFamily="InterBlack" fontSize={52} fill={i === 17 ? '#cf3f45' : '#4d5b68'}>{i + 1}</text>;
    })}
    {ring > 0 && <path d={`M ${CAL_DAY[0] + 46} ${CAL_DAY[1] - 44} Q ${CAL_DAY[0] - 40} ${CAL_DAY[1] - 82} ${CAL_DAY[0] - 66} ${CAL_DAY[1] - 4} Q ${CAL_DAY[0] - 62} ${CAL_DAY[1] + 66} ${CAL_DAY[0] + 8} ${CAL_DAY[1] + 62} Q ${CAL_DAY[0] + 78} ${CAL_DAY[1] + 48} ${CAL_DAY[0] + 66} ${CAL_DAY[1] - 14} Q ${CAL_DAY[0] + 52} ${CAL_DAY[1] - 62} ${CAL_DAY[0] - 6} ${CAL_DAY[1] - 66}`} fill="none" stroke="#cf3f45" strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={`${ring} 2`} />}
  </g>
);

// countdown: the arc that is left (k 1 → 0) around whatever it is drawn on
export const Clock: React.FC<{at: P2; r: number; k: number; f: number; pop: number}> = ({at, r, k, f, pop}) => {
  const a = -Math.PI / 2 + Math.max(0.001, Math.min(0.9999, k)) * Math.PI * 2, col = k > 0.45 ? '#ffd166' : k > 0.2 ? '#ff9a3c' : '#ff4a3a';
  const L = (rr: number, t: number): P2 => [Math.cos(t) * rr, Math.sin(t) * rr];
  const e = L(r, a);
  return (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${pop})`} opacity={Math.min(1, pop * 1.4)} strokeLinecap="round" fill="none">
      <circle r={r} stroke={INK} strokeWidth={r * 0.23} />
      <circle r={r} stroke="#3a3f58" strokeWidth={r * 0.14} />
      <path d={`M 0 ${-r} A ${r} ${r} 0 ${k > 0.5 ? 1 : 0} 1 ${e[0]} ${e[1]}`} stroke={col} strokeWidth={r * 0.14} />
      {Array.from({length: 12}).map((_, i) => {
        const p = L(r * 0.84, (i * Math.PI) / 6), q = L(r * (i % 3 ? 0.79 : 0.73), (i * Math.PI) / 6);
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={6} />;
      })}
      <circle cx={e[0]} cy={e[1]} r={r * 0.12} fill="#ffffff" stroke={INK} strokeWidth={6} transform={`rotate(${Math.sin(f / 3) * 1.5})`} />
    </g>
  );
};

// small clock face, one per year of the guarantee
export const YearPip: React.FC<{at: P2; k: number; f: number}> = ({at, k, f}) => (
  <g transform={`translate(${at[0]} ${at[1]}) scale(${k})`} strokeLinecap="round">
    <circle r={58} fill="#fbf6ea" stroke={INK} strokeWidth={9} />
    <circle r={46} fill="none" stroke="#ffd166" strokeWidth={9} />
    <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={8} transform={`rotate(${f * 7})`} />
    <line x1={0} y1={0} x2={0} y2={-20} stroke={INK} strokeWidth={8} transform={`rotate(${f * 0.9 + 60})`} />
    <circle r={6} fill={INK} />
  </g>
);

export const Mug: React.FC<{at: P2; u: number; col: string; side: -1 | 1; f: number; rot?: number}> = ({at, u, col, side, f, rot = 0}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${u})`} strokeLinejoin="round" strokeLinecap="round">
    {[-14, 14].map((x) => <path key={x} d={`M ${x} -58 Q ${x + 12 * Math.sin(f / 8 + x)} -76 ${x} -92 Q ${x - 12 * Math.sin(f / 8 + x)} -108 ${x} -122`} fill="none" stroke="#ffffff" strokeOpacity={0.75} strokeWidth={7} />)}
    <path d={`M ${side * 34} -28 Q ${side * 72} -30 ${side * 66} 6 Q ${side * 58} 32 ${side * 28} 24`} fill="none" stroke={INK} strokeWidth={21} />
    <path d={`M ${side * 34} -28 Q ${side * 72} -30 ${side * 66} 6 Q ${side * 58} 32 ${side * 28} 24`} fill="none" stroke={col} strokeWidth={10} />
    <path d="M -46 -44 L 46 -44 L 38 34 Q 34 48 20 48 L -20 48 Q -34 48 -38 34 Z" fill={col} stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-44} rx={46} ry={11} fill="#9a5a2c" stroke={INK} strokeWidth={6} />
    <path d="M -28 -18 L -24 22" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={7} />
  </g>
);
