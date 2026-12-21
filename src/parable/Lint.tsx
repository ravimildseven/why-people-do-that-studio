import React from 'react';
import {INK} from '../kit/Person';

// The hero prop of P06: a thick grey lint sheet, drawn between four screen points so it can be peeled, held or hung.
export type P2 = [number, number];
export const mix2 = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const LINT = {face: '#aaa8b2', light: '#cbc9d1', shade: '#7d7b87', deep: '#5f5d69'};

// fluffy closed outline through the corners; each side may bow by `sag` px (down for top/bottom, sideways for l/r)
const outline = (q: P2[], sag: number[], fluff: number, seed: number) => {
  const pts: P2[] = [];
  q.forEach((a, s) => {
    const b = q[(s + 1) % 4];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(5, Math.round(len / 26));
    const nx = -(b[1] - a[1]) / (len || 1), ny = (b[0] - a[0]) / (len || 1);
    for (let i = 0; i < n; i++) {
      const t = i / n, bow = 4 * t * (1 - t) * sag[s];
      const j = (rnd(seed + s * 50 + i) - 0.5) * 2 * fluff * (i ? 1 : 0.3);
      const p = mix2(a, b, t);
      pts.push(s % 2 ? [p[0] + nx * j + bow, p[1] + ny * j] : [p[0] + nx * j, p[1] + ny * j + bow]);
    }
  });
  // smooth: midpoints as anchors, points as controls
  const m = (i: number) => mix2(pts[i % pts.length], pts[(i + 1) % pts.length], 0.5);
  let d = `M ${m(0)[0]} ${m(0)[1]}`;
  for (let i = 1; i <= pts.length; i++) d += ` Q ${pts[i % pts.length][0]} ${pts[i % pts.length][1]} ${m(i)[0]} ${m(i)[1]}`;
  return d + ' Z';
};
const THREADS = ['#7a4f78', '#3f8f86', '#e8a93a', '#c94f4f'];

export const LintSheet: React.FC<{q: [P2, P2, P2, P2]; id: string; u: number; thick?: number; sag?: number[]; seed?: number}> = ({q, id, u, thick = 14, sag = [0, 0, 0, 0], seed = 1}) => {
  // q = TL, TR, BR, BL; u = px per rig unit (sizes the ink, fluff and fibres)
  const d = outline(q, [sag[0], sag[1], sag[2], sag[3]], 5 * u, seed);
  const at = (x: number, y: number): P2 => {
    const p = mix2(mix2(q[0], q[1], x), mix2(q[3], q[2], x), y);
    return [p[0], p[1] + 4 * x * (1 - x) * sag[0] * (1 - y) + 4 * x * (1 - x) * sag[2] * -y];
  };
  const w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), h = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
  const n = Math.min(90, Math.max(8, Math.round((w * h) / (900 * u * u))));
  return (
    <g strokeLinejoin="round">
      <path d={d} transform={`translate(${thick * 0.55 * u} ${thick * u})`} fill={LINT.shade} stroke={INK} strokeWidth={6 * u} />
      <path d={d} transform={`translate(${thick * 0.28 * u} ${thick * 0.5 * u})`} fill={LINT.deep} opacity={0.5} />
      <path d={d} fill={LINT.face} stroke={INK} strokeWidth={6 * u} />
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round">
        {Array.from({length: 7}).map((_, i) => {
          const p = at(rnd(seed + i * 9), rnd(seed + i * 9 + 4));
          return <ellipse key={'c' + i} cx={p[0]} cy={p[1]} rx={(20 + 22 * rnd(i + 3)) * u} ry={(9 + 9 * rnd(i + 5)) * u} fill={i % 2 ? LINT.light : LINT.shade} opacity={0.35} />;
        })}
        {Array.from({length: n}).map((_, i) => {
          const p = at(rnd(seed + i * 3 + 70), rnd(seed + i * 3 + 71));
          const a = rnd(seed + i * 3 + 72) * Math.PI, l = (7 + 9 * rnd(i + 8)) * u;
          const c = i % 11 === 0 ? THREADS[(i / 11) % 4 | 0] : i % 2 ? LINT.light : LINT.shade;
          const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
          return <path key={i} d={`M ${p[0] - dx} ${p[1] - dy} Q ${p[0] + dy * 0.7} ${p[1] - dx * 0.7} ${p[0] + dx} ${p[1] + dy}`} stroke={c} strokeWidth={(i % 11 === 0 ? 2.4 : 2.8) * u} />;
        })}
      </g>
    </g>
  );
};

// the lint screen: a pale frame with a fine mesh, drawn on four screen points (TL, TR, BR, BL)
export const Screen: React.FC<{q: [P2, P2, P2, P2]; u: number}> = ({q, u}) => {
  const at = (x: number, y: number) => mix2(mix2(q[0], q[1], x), mix2(q[3], q[2], x), y);
  const pt = (p: P2) => p.join(',');
  return (
    <g strokeLinejoin="round">
      <polygon points={q.map(pt).join(' ')} fill="#f7f1e3" stroke={INK} strokeWidth={14 * u} />
      <polygon points={q.map(pt).join(' ')} fill="#4d5b68" stroke="#e8a93a" strokeWidth={7 * u} />
      {Array.from({length: 11}).map((_, i) => {
        const a = at((i + 1) / 12, 0.03), b = at((i + 1) / 12, 0.97);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#8fa0ae" strokeWidth={1.8 * u} />;
      })}
      {Array.from({length: 8}).map((_, i) => {
        const a = at(0.03, (i + 1) / 9), b = at(0.97, (i + 1) / 9);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#8fa0ae" strokeWidth={1.8 * u} />;
      })}
    </g>
  );
};

// little bits of fluff shaken loose at a point
export const Fluff: React.FC<{at: P2; f: number; f0: number; u: number; n?: number; seed?: number}> = ({at, f, f0, u, n = 12, seed = 0}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const t = (f - f0 - i * 1.3) / 34;
      if (t < 0 || t > 1) return null;
      const a = rnd(i + seed) * Math.PI * 2, r = (30 + 95 * rnd(i + seed + 5)) * u * (1 - (1 - t) ** 2);
      return <circle key={i} cx={at[0] + Math.cos(a) * r} cy={at[1] + Math.sin(a) * r * 0.6 + 70 * u * t * t} r={(4 + 5 * rnd(i + 9)) * u * (1 - 0.4 * t)} fill={LINT.light} stroke={INK} strokeWidth={2.2 * u} opacity={t > 0.75 ? (1 - t) / 0.25 : 1} />;
    })}
  </g>
);
