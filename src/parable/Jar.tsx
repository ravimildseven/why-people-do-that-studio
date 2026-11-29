import React from 'react';
import {INK} from '../kit/Person';

// A glass jar of mango pulp that can freeze, swell, crack and burst.
// Local units: jar is 200 wide × 330 tall, origin at the bottom centre (y up is negative).
// fill: 0..1 of the inner height (Aaji ≈ 0.86 with a 2 cm gap; Dev = 1.0, brim-full)
// freeze: 0..1 (frozen from the walls inward). Water expands ~9% as it freezes, so the pulp top rises by
// up to 9% of the pulp height; whatever doesn't fit pushes the lid and then the glass.
// falseColour: show temperature (warm orange core → icy blue-white rim) for the signature macro.

export const MANGO = '#f2a23a';
export const MANGO_DARK = '#d9822b';
const W = 200;
const H = 330;
const NECK = 44;
const INNER_TOP = -H + NECK; // inner top of the body (below the neck)

export type JarProps = {
  fill: number;
  freeze?: number;
  falseColour?: boolean;
  crack?: number; // 0..1 crack lines spreading
  burst?: number; // 0..1 lid pops, ice dome pushes out, shards fly
  id: string;
  frost?: number; // outside frost on the glass 0..1
};

export const Jar: React.FC<JarProps> = ({fill, freeze = 0, falseColour, crack = 0, burst = 0, id, frost = 0}) => {
  const innerH = H - NECK - 16;
  const pulpH = innerH * fill;
  const expansion = 0.09 * freeze; // 9% volume growth when fully frozen
  const room = innerH - pulpH;
  const wantRise = pulpH * expansion;
  const rise = Math.min(wantRise, room + 30 * burst + 6); // beyond the room, the lid takes it
  const overflow = Math.max(0, wantRise - room); // how hard the ice pushes on the lid
  const top = -16 - pulpH - rise;
  const lidLift = Math.min(18, overflow * 0.8) + burst * 140;
  const lidTilt = burst * 38;
  const body = `M ${-W / 2 + 18} -6 Q ${-W / 2} -6 ${-W / 2} -30 L ${-W / 2} ${INNER_TOP + 30} Q ${-W / 2} ${INNER_TOP} ${-W / 2 + 40} ${INNER_TOP - 8} L ${-W / 2 + 40} ${-H + 10} L ${W / 2 - 40} ${-H + 10} L ${W / 2 - 40} ${INNER_TOP - 8} Q ${W / 2} ${INNER_TOP} ${W / 2} ${INNER_TOP + 30} L ${W / 2} -30 Q ${W / 2} -6 ${W / 2 - 18} -6 Z`;
  const warm = falseColour ? '#ff8a3d' : MANGO;
  const cold = falseColour ? '#e8f6ff' : '#ffe2a8';
  return (
    <g>
      <defs>
        <clipPath id={id + 'in'}>
          <path d={body} />
        </clipPath>
        <radialGradient id={id + 'fc'} cx="0.5" cy="0.55" r="0.65">
          <stop offset={0} stopColor={warm} />
          <stop offset={Math.max(0.01, 1 - freeze)} stopColor={falseColour ? '#ffd166' : MANGO} />
          <stop offset={Math.min(1, 1.02 - freeze * 0.6)} stopColor={falseColour ? '#7cc8ff' : '#f6c873'} />
          <stop offset={1} stopColor={cold} />
        </radialGradient>
      </defs>
      {/* contents */}
      <g clipPath={`url(#${id}in)`}>
        <rect x={-W / 2} y={-H} width={W} height={H} fill="#dfeef5" opacity={0.25} />
        <path d={`M ${-W / 2} ${top + 8} Q 0 ${top - 10 - rise * 0.6} ${W / 2} ${top + 8} L ${W / 2} 0 L ${-W / 2} 0 Z`} fill={freeze > 0 ? `url(#${id}fc)` : MANGO} />
        {freeze > 0.05 &&
          Array.from({length: 14}).map((_, i) => {
            const x = -W / 2 + 12 + ((i * 53) % (W - 24));
            const y = top + 24 + ((i * 97) % Math.max(20, pulpH - 30));
            return <path key={i} d={`M ${x - 7} ${y} L ${x + 7} ${y} M ${x} ${y - 7} L ${x} ${y + 7}`} stroke="#ffffff" strokeWidth={3} opacity={0.7 * freeze} strokeLinecap="round" />;
          })}
        {/* pulp highlight */}
        <path d={`M ${-W / 2 + 22} ${top + 30} L ${-W / 2 + 22} -40`} stroke="#ffffff" strokeOpacity={0.25} strokeWidth={10} strokeLinecap="round" />
      </g>
      {/* glass */}
      <path d={body} fill="#cfe8f2" fillOpacity={0.18} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${W / 2 - 26} ${INNER_TOP + 36} L ${W / 2 - 26} -40`} stroke="#ffffff" strokeOpacity={0.6} strokeWidth={8} strokeLinecap="round" />
      {frost > 0 && <path d={body} fill="#ffffff" opacity={0.14 * frost} />}
      {/* cracks spreading from the shoulder */}
      {crack > 0 && (
        <g stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M -40 ${INNER_TOP} l 16 ${40 * crack} l -14 ${30 * crack} l 18 ${46 * crack} l -10 ${40 * crack}`} />
          <path d={`M 44 ${INNER_TOP + 6} l -12 ${36 * crack} l 18 ${34 * crack} l -16 ${52 * crack}`} />
          {crack > 0.5 && <path d={`M -20 ${INNER_TOP + 70} l 40 ${18 * crack} l 20 ${-10 * crack}`} />}
        </g>
      )}
      {/* ice dome pushing out of the mouth when it bursts */}
      {burst > 0 && (
        <path d={`M ${-W / 2 + 44} ${-H + 12} Q 0 ${-H - 120 * burst} ${W / 2 - 44} ${-H + 12} Z`} fill="#eaf6ff" stroke={INK} strokeWidth={6} />
      )}
      {/* lid */}
      <g transform={`translate(0 ${-lidLift}) rotate(${lidTilt} ${W / 2 - 40} ${-H + 6})`}>
        <rect x={-W / 2 + 32} y={-H - 10} width={W - 64} height={28} rx={8} fill="#b9c2cc" stroke={INK} strokeWidth={6} />
        <path d={`M ${-W / 2 + 44} ${-H - 2} L ${W / 2 - 44} ${-H - 2}`} stroke="#ffffff" strokeOpacity={0.5} strokeWidth={4} />
      </g>
      {/* shards */}
      {burst > 0 &&
        [[-1, 0.7], [1, 0.9], [-1, 1.3], [1, 1.5], [-1, 1.1]].map(([s, k], i) => (
          <path key={i} d="M 0 0 l 40 -14 l -10 44 Z" fill="#eaf7ff" stroke={INK} strokeWidth={5} transform={`translate(${s * (60 + 160 * burst * k)} ${INNER_TOP + 40 - 140 * burst * k + 200 * burst * burst}) rotate(${burst * 300 * k * s})`} />
        ))}
    </g>
  );
};
