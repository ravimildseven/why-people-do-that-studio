import React from 'react';
import {INK} from '../kit/Person';

// Props for P03 "The Rice Left Out", drawn in world pixels (the camera transforms them). No text anywhere:
// the clock has ticks, not numerals; the hazard tape has stripes, not words.

const o = (w = 6) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const RICE = '#fbf7ea';
const STEEL = '#cfd6dc';
const STEEL_D = '#9aa6ae';

// small steam puffs rising from (x, y); k = strength
export const Steam: React.FC<{x: number; y: number; t: number; k: number; w?: number}> = ({x, y, t, k, w = 160}) => (
  <g opacity={k}>
    {Array.from({length: 5}).map((_, i) => {
      const q = (t / 45 + i / 5) % 1;
      return <circle key={i} cx={x + (rnd(i) - 0.5) * w + Math.sin(t / 12 + i) * 14} cy={y - q * 260} r={18 + 30 * q} fill="#ffffff" opacity={Math.sin(Math.PI * q) * 0.7} />;
    })}
  </g>
);

// steel pot with a dome of rice; base centre at (0,0)
export const RicePot: React.FC<{lid?: boolean; tape?: number}> = ({lid = false, tape = 0}) => (
  <g>
    <path d="M -160 -200 L 160 -200 L 150 -10 Q 0 14 -150 -10 Z" fill={STEEL} {...o()} />
    <path d="M -150 -150 L 150 -150" stroke={STEEL_D} strokeWidth={8} />
    <path d="M 100 -190 L 96 -30" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={14} strokeLinecap="round" />
    <rect x={-210} y={-188} width={54} height={22} rx={11} fill={STEEL_D} {...o(5)} />
    <rect x={156} y={-188} width={54} height={22} rx={11} fill={STEEL_D} {...o(5)} />
    <ellipse cx={0} cy={-200} rx={164} ry={34} fill={STEEL_D} {...o()} />
    {lid ? (
      <g>
        <ellipse cx={0} cy={-206} rx={170} ry={36} fill={STEEL} {...o()} />
        <circle cx={0} cy={-244} r={18} fill={STEEL_D} {...o(5)} />
      </g>
    ) : (
      <g>
        <path d="M -150 -204 Q -110 -290 0 -296 Q 110 -290 150 -204 Q 0 -176 -150 -204 Z" fill={RICE} {...o(5)} />
        {Array.from({length: 22}).map((_, i) => (
          <ellipse key={i} cx={-110 + rnd(i) * 220} cy={-270 + rnd(i + 40) * 56} rx={9} ry={4} fill="#e9e2c8" transform={`rotate(${rnd(i + 9) * 180} ${-110 + rnd(i) * 220} ${-270 + rnd(i + 40) * 56})`} />
        ))}
      </g>
    )}
    {/* hazard tape around the pot (stripes, no words) */}
    {tape > 0 && (
      <g opacity={tape}>
        <defs>
          <pattern id="haz" width={60} height={60} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={60} height={60} fill="#ffd166" />
            <rect width={28} height={60} fill={INK} />
          </pattern>
        </defs>
        <path d="M -250 -150 Q 0 -70 250 -150 L 250 -100 Q 0 -20 -250 -100 Z" fill="url(#haz)" {...o(5)} />
      </g>
    )}
  </g>
);

// wide steel plate (thali) seen from the front-above; `spread` 0 = a mound in the middle, 1 = a thin layer
export const WidePlate: React.FC<{spread?: number; rice?: boolean; fried?: boolean}> = ({spread = 1, rice = true, fried = false}) => {
  const rx = 70 + 140 * spread;
  const h = 70 - 58 * spread;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={250} ry={58} fill={STEEL_D} {...o()} />
      <ellipse cx={0} cy={-8} rx={222} ry={46} fill={STEEL} {...o(4)} />
      {rice && (
        <g>
          <path d={`M ${-rx} -8 Q ${-rx * 0.8} ${-8 - h - 30 * (1 - spread)} 0 ${-8 - h - 30 * (1 - spread)} Q ${rx * 0.8} ${-8 - h - 30 * (1 - spread)} ${rx} -8 Q 0 ${26 + 6 * spread} ${-rx} -8 Z`} fill={fried ? '#f1d27a' : RICE} {...o(4)} />
          {Array.from({length: 18}).map((_, i) => {
            const x = (rnd(i) - 0.5) * rx * 1.6;
            const y = -10 - rnd(i + 5) * (h * 0.7 + 10);
            if (fried) return <circle key={i} cx={x} cy={y} r={9} fill={i % 3 ? '#5fae4a' : '#f08a3c'} {...o(2)} />;
            return <ellipse key={i} cx={x} cy={y} rx={8} ry={3.5} fill="#e9e2c8" />;
          })}
        </g>
      )}
    </g>
  );
};

// fridge standing on the floor; base centre at (0,0), ~1100 tall. `door` 0 closed → 1 open (hinge on the right)
export const Fridge: React.FC<{door?: number; plate?: number; children?: React.ReactNode}> = ({door = 0, plate = -1, children}) => (
  <g>
    <rect x={-260} y={-1100} width={520} height={1100} rx={30} fill="#eef2f4" {...o()} />
    {/* inside: cool light, shelves */}
    <rect x={-230} y={-1070} width={460} height={1040} rx={16} fill="#dff3ff" {...o(4)} />
    {[-820, -560, -300].map((y) => <rect key={y} x={-230} y={y} width={460} height={14} fill="#b9dcef" {...o(3)} />)}
    <rect x={-200} y={-1000} width={120} height={160} rx={14} fill="#f2a23a" {...o(4)} />
    <rect x={40} y={-470} width={150} height={150} rx={14} fill="#7fbf6a" {...o(4)} />
    {plate >= 0 && <g transform={`translate(${-20 + 260 * (1 - plate)} -578) scale(0.62)`}><WidePlate spread={1} /></g>}
    {children}
    {/* the door swings open to the right */}
    <g transform={`translate(260 0) scale(${1 - 1.15 * door} 1) translate(-260 0)`}>
      <rect x={-260} y={-1100} width={520} height={1100} rx={30} fill="#f7f9fa" {...o()} />
      <line x1={-260} y1={-760} x2={260} y2={-760} {...o(4)} />
      <rect x={-210} y={-720} width={22} height={200} rx={11} fill={STEEL_D} {...o(4)} />
      <rect x={-210} y={-960} width={22} height={140} rx={11} fill={STEEL_D} {...o(4)} />
    </g>
  </g>
);

export const CompostBin: React.FC<{lid?: number}> = ({lid = 0}) => (
  <g>
    <path d="M -150 -300 L 150 -300 L 126 0 L -126 0 Z" fill="#4f8a4a" {...o()} />
    <path d="M -20 -200 q 40 -50 70 -10 q -30 50 -70 10 Z" fill="#9fd07f" {...o(4)} />
    <line x1={-20} y1={-200} x2={-56} y2={-150} {...o(4)} />
    <g transform={`rotate(${-70 * lid} -160 -300)`}>
      <rect x={-166} y={-330} width={332} height={36} rx={14} fill="#3c6e38" {...o()} />
    </g>
  </g>
);

// microwave on the counter; base centre at (0,0). `heat` 0..1 = the glow while it runs
export const Microwave: React.FC<{heat?: number; t?: number; children?: React.ReactNode}> = ({heat = 0, t = 0, children}) => (
  <g>
    <rect x={-230} y={-260} width={460} height={260} rx={22} fill="#e9edf0" {...o()} />
    <rect x={-200} y={-232} width={300} height={204} rx={12} fill={heat > 0 ? '#ffcf7a' : '#3a4452'} {...o(5)} />
    {heat > 0 && <rect x={-200} y={-232} width={300} height={204} rx={12} fill="#ff9a3c" opacity={0.25 + 0.15 * Math.sin(t / 3)} />}
    <g>{children}</g>
    <rect x={124} y={-232} width={80} height={204} rx={10} fill="#d3d9de" {...o(4)} />
    {[0, 1, 2].map((i) => <circle key={i} cx={164} cy={-190 + i * 46} r={12} fill={STEEL_D} {...o(3)} />)}
  </g>
);

// analog wall clock (ticks only); `hours` is a float (e.g. 22.5 = 10:30)
export const WallClock: React.FC<{hours: number; r?: number}> = ({hours, r = 90}) => {
  const h = ((hours % 12) / 12) * 360;
  const m = ((hours % 1) * 360);
  return (
    <g>
      <circle r={r} fill="#fffaf0" {...o(8)} />
      {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-r + 12} x2={0} y2={-r + (i % 3 ? 22 : 30)} {...o(i % 3 ? 4 : 7)} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-r * 0.5} {...o(10)} transform={`rotate(${h})`} />
      <line x1={0} y1={0} x2={0} y2={-r * 0.75} {...o(6)} transform={`rotate(${m})`} />
      <circle r={9} fill={INK} />
    </g>
  );
};

// the macro view inside the pot: big rice grains, spores on them, then bacteria (n of them) and toxin specks
export const PotMacro: React.FC<{t: number; heat?: number; awake?: number; n?: number; toxin?: number}> = ({t, heat = 0, awake = 0, n = 0, toxin = 0}) => (
  <g>
    <rect x={-500} y={-300} width={2080} height={2600} fill="#3a2a1e" />
    {Array.from({length: 26}).map((_, i) => {
      const x = 60 + rnd(i) * 960, y = 520 + rnd(i + 30) * 760, a = rnd(i + 60) * 180;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
          <ellipse rx={120} ry={46} fill={RICE} {...o(5)} />
          <ellipse cx={-30} cy={-14} rx={50} ry={10} fill="#ffffff" opacity={0.7} />
          {/* a dormant spore sitting on the grain */}
          {i % 2 === 0 && <g opacity={1 - awake}><ellipse cx={50} cy={8} rx={34} ry={22} fill="#ffb02e" opacity={0.35} /><ellipse cx={50} cy={8} rx={24} ry={15} fill="#e8a23a" {...o(4)} /><ellipse cx={44} cy={3} rx={8} ry={4} fill="#ffe2a8" /></g>}
        </g>
      );
    })}
    {/* cooking heat: wavy lines rising (the spores stay put) */}
    {heat > 0 && Array.from({length: 6}).map((_, i) => {
      const q = (t / 30 + i / 6) % 1;
      return <path key={'h' + i} d={`M ${120 + i * 160} ${1400 - q * 900} q 20 -30 0 -60 q -20 -30 0 -60`} fill="none" stroke="#ff8a3c" strokeWidth={8} strokeLinecap="round" opacity={heat * Math.sin(Math.PI * q)} />;
    })}
    {/* bacteria: rounded rods, wiggling */}
    {Array.from({length: Math.min(n, 400)}).map((_, i) => {
      const x = 40 + rnd(i + 200) * 1000, y = 480 + rnd(i + 900) * 860, a = rnd(i + 500) * 180 + Math.sin(t / 8 + i) * 8;
      const born = Math.min(1, n - i);
      return <rect key={'b' + i} x={-22} y={-9} width={44} height={18} rx={9} fill="#3fb6a8" stroke={INK} strokeWidth={3} transform={`translate(${x} ${y}) rotate(${a}) scale(${born})`} />;
    })}
    {/* toxin: small purple stars */}
    {toxin > 0 && Array.from({length: 60}).map((_, i) => {
      const x = 40 + rnd(i + 3000) * 1000, y = 480 + rnd(i + 4000) * 860;
      const s = Math.max(0, Math.min(1, toxin * 1.6 - (i / 60) * 0.6));
      return <path key={'x' + i} d="M 0 -16 L 5 -5 L 16 0 L 5 5 L 0 16 L -5 5 L -16 0 L -5 -5 Z" fill="#9b5de5" stroke={INK} strokeWidth={2} transform={`translate(${x} ${y}) scale(${s}) rotate(${t * 2 + i * 20})`} />;
    })}
  </g>
);

// toxin stars inside the microwave bowl (they stay, whatever the heat)
export const BowlWithToxin: React.FC<{t: number}> = ({t}) => (
  <g>
    <path d="M -90 -40 Q -86 20 0 24 Q 86 20 90 -40 Z" fill="#e8eef2" {...o(4)} />
    <path d="M -84 -40 Q 0 -80 84 -40 Z" fill={RICE} {...o(3)} />
    {[[-40, -50], [10, -62], [50, -46], [-10, -40]].map(([x, y], i) => (
      <path key={i} d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z" fill="#9b5de5" stroke={INK} strokeWidth={2} transform={`translate(${x} ${y}) rotate(${t * 3 + i * 40})`} />
    ))}
  </g>
);
