import React from 'react';
import {INK} from '../kit/Person';
import {Jar} from './Jar';

// Sets for the parable series, drawn in world pixels on a 1080×1920 canvas (the camera transforms them).
// Bright, warm Konkan daylight for kitchens and the street; icy blue for the cold store. No text in any set.

const o = (w = 6) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});

// ---------------------------------------------------------------- kitchens
export const Kitchen: React.FC<{variant: 'aaji' | 'dev'; id: string; jars?: number; jarFill?: number; counterJar?: boolean}> = ({variant, id, jars = 6, jarFill, counterJar = false}) => {
  const aaji = variant === 'aaji';
  const wall = aaji ? '#ecc48d' : '#b9cfd0';
  const wall2 = aaji ? '#e3b277' : '#a7c0c2';
  const shelf = aaji ? '#8a5a3c' : '#9aa6ae';
  const fill = jarFill ?? (aaji ? 0.86 : 1);
  return (
    <g>
      <defs>
        <linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor={wall} />
          <stop offset={1} stopColor={wall2} />
        </linearGradient>
      </defs>
      <rect x={-400} y={-200} width={1880} height={1500} fill={`url(#${id}w)`} />
      {/* tiled band behind the counter */}
      {Array.from({length: 18}).map((_, i) => (
        <rect key={i} x={-400 + i * 110} y={1080} width={108} height={170} fill={aaji ? (i % 2 ? '#d98c5f' : '#e9a777') : i % 2 ? '#dfe7ea' : '#cfd9dd'} stroke={INK} strokeOpacity={0.25} strokeWidth={3} />
      ))}
      {/* window with banana leaves and hot sun */}
      <g transform="translate(120 230)">
        <rect x={0} y={0} width={330} height={380} rx={10} fill={aaji ? '#9fd8f2' : '#bfe3f0'} {...o(10)} />
        <circle cx={250} cy={90} r={50} fill="#fff4c2" />
        <path d="M 10 380 Q 60 200 180 160 Q 120 260 120 380 Z" fill="#4f8a4a" {...o(5)} />
        <path d="M 330 300 Q 220 220 200 120 Q 280 170 330 200 Z" fill="#5d9a52" {...o(5)} />
        <line x1={165} y1={0} x2={165} y2={380} {...o(8)} />
      </g>
      {/* shelves with jars */}
      {[560, 860].map((y, r) => (
        <g key={y}>
          <rect x={520} y={y} width={620} height={26} rx={5} fill={shelf} {...o()} />
          {Array.from({length: aaji ? jars : jars + 2}).map((_, i) => (
            <g key={i} transform={`translate(${580 + i * (aaji ? 98 : 76)} ${y}) scale(${aaji ? 0.42 : 0.36})`}>
              <Jar id={`${id}s${r}${i}`} fill={fill} />
            </g>
          ))}
        </g>
      ))}
      {/* brass/steel pots on a hook rail */}
      {[0, 1, 2].map((i) => (
        <g key={'p' + i} transform={`translate(${120 + i * 120} 720)`}>
          <line x1={0} y1={0} x2={0} y2={40} {...o(4)} />
          <path d="M -44 40 L 44 40 Q 40 110 0 112 Q -40 110 -44 40 Z" fill={aaji ? '#d7a340' : '#c9d1d8'} {...o()} />
        </g>
      ))}
      {/* counter */}
      <rect x={-400} y={1250} width={1880} height={70} fill={aaji ? '#7a4b33' : '#7f8c95'} {...o()} />
      <rect x={-400} y={1320} width={1880} height={700} fill={aaji ? '#a35f3d' : '#9aa6ae'} />
      {Array.from({length: 9}).map((_, i) => <rect key={'d' + i} x={-380 + i * 220} y={1360} width={200} height={300} rx={10} fill="none" {...o(4)} opacity={0.4} />)}
      {counterJar && null}
    </g>
  );
};

// ---------------------------------------------------------------- street in a heatwave
export const Street: React.FC<{id: string; heat?: number}> = ({id, heat = 1}) => (
  <g>
    <defs>
      <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#ffd27a" />
        <stop offset={1} stopColor="#ffefc9" />
      </linearGradient>
      <radialGradient id={id + 'sun'}>
        <stop offset={0} stopColor="#fff7d6" />
        <stop offset={1} stopColor="#ffd27a" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect x={-400} y={-200} width={1880} height={1400} fill={`url(#${id}sky)`} />
    <circle cx={820} cy={220} r={260 * heat} fill={`url(#${id}sun)`} />
    <circle cx={820} cy={220} r={90} fill="#fff9e3" />
    {/* mango trees */}
    {[[-60, 760], [1120, 740]].map(([x, y], i) => (
      <g key={i}>
        <rect x={x - 22} y={y} width={44} height={300} fill="#7a4b33" {...o()} />
        <circle cx={x} cy={y - 20} r={170} fill="#4f8a4a" {...o()} />
        {[[-60, 20], [50, -40], [80, 60], [-20, -90]].map(([dx, dy], k) => <ellipse key={k} cx={x + dx} cy={y + dy} rx={16} ry={20} fill="#f2a23a" {...o(4)} />)}
      </g>
    ))}
    {/* Aaji's house: laterite walls, red tiled roof */}
    <g transform="translate(80 700)">
      <path d="M -60 120 L 200 -40 L 460 120 Z" fill="#c4553b" {...o()} />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={-40 + i * 80} y1={110} x2={200 + (i - 2.5) * 40} y2={-30} stroke={INK} strokeOpacity={0.3} strokeWidth={4} />)}
      <rect x={-20} y={120} width={440} height={420} fill="#b5523b" {...o()} />
      <rect x={130} y={300} width={140} height={240} rx={8} fill="#5a3a2a" {...o()} />
      <rect x={20} y={200} width={90} height={90} rx={6} fill="#ffd98a" {...o(5)} />
    </g>
    {/* Dev's shop: steel shutter, teal */}
    <g transform="translate(640 820)">
      <rect x={0} y={0} width={420} height={420} fill="#3f8f86" {...o()} />
      <rect x={0} y={-60} width={420} height={70} fill="#2f6e67" {...o()} />
      <rect x={40} y={110} width={340} height={310} fill="#c9d1d8" {...o(5)} />
      {Array.from({length: 9}).map((_, i) => <line key={i} x1={40} y1={140 + i * 32} x2={380} y2={140 + i * 32} stroke={INK} strokeOpacity={0.35} strokeWidth={4} />)}
    </g>
    {/* road */}
    <rect x={-400} y={1240} width={1880} height={800} fill="#d9b38c" />
    <path d="M -400 1240 L 1480 1240" {...o()} />
    {/* heat shimmer */}
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${60 + i * 150} 1300 q 20 -20 40 0 q 20 20 40 0`} fill="none" stroke="#fff3d6" strokeWidth={5} opacity={0.6 * heat} />)}
  </g>
);

// ---------------------------------------------------------------- cold store
export const ColdStore: React.FC<{id: string; dark?: number; shelves?: 'empty' | 'split' | 'dev'; freeze?: number; devCrack?: number; devBurst?: number[]; aajiFill?: number; door?: number; garland?: boolean; tags?: boolean}> = ({
  id, dark = 0, shelves = 'split', freeze = 0, devCrack = 0, devBurst = [], door = 0, garland = false, tags = false,
}) => (
  <g>
    <defs>
      <linearGradient id={id + 'cs'} x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#d7ecf8" />
        <stop offset={1} stopColor="#8fbfe0" />
      </linearGradient>
    </defs>
    <rect x={-400} y={-200} width={1880} height={2400} fill={`url(#${id}cs)`} />
    {/* light strips */}
    {[0, 1, 2].map((i) => <rect key={i} x={-200 + i * 520} y={40} width={300} height={22} rx={11} fill="#ffffff" opacity={0.9} />)}
    {/* rack shelves: left = Aaji's jars (gaps), right = Dev's (brim-full, packed) */}
    {[560, 940, 1320].map((y, r) => (
      <g key={y}>
        <rect x={-300} y={y} width={1680} height={24} fill="#9aa6ae" {...o()} />
        {tags && shelves === 'split' && <rect x={-300} y={y} width={1060} height={24} fill="#c4553b" {...o()} />}
        {tags && shelves === 'split' && <rect x={760} y={y} width={620} height={24} fill="#3f8f86" {...o()} />}
        {shelves !== 'empty' &&
          Array.from({length: 7}).map((_, i) => {
            const dev = shelves === 'dev' || i >= 4;
            const k = r * 7 + i;
            const b = dev ? devBurst[k % devBurst.length] ?? 0 : 0;
            return (
              <g key={i} transform={`translate(${shelves === 'dev' ? -150 + i * 190 : dev ? 830 + (i - 4) * 160 : -150 + i * 230} ${y}) scale(0.58)`}>
                <Jar id={`${id}c${k}`} fill={dev ? 1 : 0.86} freeze={freeze} frost={freeze} crack={dev ? devCrack : 0} burst={b} />
                {tags && !dev && <path d="M 104 -286 l 16 0 l 0 38 l -16 0" fill="none" stroke="#ffd166" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
              </g>
            );
          })}
      </g>
    ))}
    {/* festival marigold garlands (the prize) */}
    {garland && [0, 1].map((g) => (
      <g key={'g' + g}>
        {Array.from({length: 15}).map((_, i) => {
          const t = i / 14;
          const x = -150 + g * 640 + t * 640;
          const y = 140 + Math.sin(Math.PI * t) * 150;
          return <circle key={i} cx={x} cy={y} r={22} fill={i % 2 ? '#f2a23a' : '#e8735a'} {...o(4)} />;
        })}
      </g>
    ))}
    {/* frost creeping in from the edges */}
    <rect x={-400} y={-200} width={1880} height={2400} fill="#ffffff" opacity={0.12 + 0.12 * freeze} />
    {/* door light flooding in */}
    {door > 0 && <path d={`M 1080 0 L ${1080 - 520 * door} 0 L ${1080 - 380 * door} 1920 L 1080 1920 Z`} fill="#fff4d6" opacity={0.85 * door} />}
    <rect x={-400} y={-200} width={1880} height={2400} fill="#0b1636" opacity={dark} />
  </g>
);

// The counter front alone, drawn over characters who stand behind the counter.
export const CounterFront: React.FC<{variant: 'aaji' | 'dev'}> = ({variant}) => {
  const aaji = variant === 'aaji';
  return (
    <g>
      <rect x={-400} y={1250} width={1880} height={70} fill={aaji ? '#7a4b33' : '#7f8c95'} {...o()} />
      <rect x={-400} y={1320} width={1880} height={700} fill={aaji ? '#a35f3d' : '#9aa6ae'} />
      {Array.from({length: 9}).map((_, i) => <rect key={'d' + i} x={-380 + i * 220} y={1360} width={200} height={300} rx={10} fill="none" {...o(4)} opacity={0.4} />)}
    </g>
  );
};
