import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, INK, Look} from '../kit/Person';
import {MIKA, AAJI} from '../cast';
import {Kitchen, ColdStore, CounterFront} from './Sets';
import {Jar} from './Jar';
import {WordCaption} from './Caption';

// Four style frames for P01 "The Half-Jar Lady" (stills for approval): hook, conflict, signature macro, payoff.

export const MIKA_ANGRY: Look = {...MIKA, skin: '#e2604f', skinShade: '#b9473c'};

const Chip: React.FC<{text: string; top: number; right?: number; bg?: string; fg?: string}> = ({text, top, right = 64, bg = '#0f1b33', fg = '#9fd3ff'}) => (
  <div style={{position: 'absolute', right, top, background: bg, color: fg, fontFamily: 'InterBlack', fontSize: 52, padding: '10px 26px 6px', borderRadius: 18, border: `5px solid ${INK}`}}>{text}</div>
);

// bracket showing the empty space at the top of a jar (jar local units, see Jar.tsx)
export const GapBracket: React.FC<{gapTop: number; gapBottom: number; x?: number; label?: string}> = ({gapTop, gapBottom, x = 118, label}) => (
  <g>
    <path d={`M ${x} ${gapTop} l 16 0 l 0 ${gapBottom - gapTop} l -16 0`} fill="none" stroke="#ffd166" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    {label && <text x={x + 30} y={(gapTop + gapBottom) / 2 + 14} fontFamily="InterBlack" fontSize={40} fill="#ffd166" stroke={INK} strokeWidth={8} paintOrder="stroke">{label}</text>}
  </g>
);

const Steam: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[0, 0, 26], [22, -18, 22], [-18, -20, 20], [6, -40, 18]].map(([dx, dy, r], i) => <circle key={i} cx={dx} cy={dy} r={r} fill="#ffffff" stroke={INK} strokeWidth={4} />)}
  </g>
);

const Hook = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <g transform="translate(-60 -120) scale(1.12)">
        <Kitchen variant="aaji" id="h" />
        <g transform="translate(900 1520) scale(1.25)">
          <Person look={AAJI} idPrefix="ha" pose="think" expression="curious" />
        </g>
        <CounterFront variant="aaji" />
        <g transform="translate(300 1300) scale(1.35)">
          <Jar id="hj" fill={0.86} />
          <GapBracket gapTop={-286} gapBottom={-248} x={104} label="" />
        </g>
        <text x={470} y={965} fontFamily="InterBlack" fontSize={54} fill="#ffd166" stroke={INK} strokeWidth={10} paintOrder="stroke">2 cm</text>
      </g>
    </svg>
    <WordCaption text="two centimetres" />
  </AbsoluteFill>
);

const Conflict = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <g transform="translate(-700 -1650) scale(2.1)">
        <Kitchen variant="aaji" id="c" />
        <g transform="translate(640 1640)">
          <Person look={MIKA_ANGRY} idPrefix="cm" pose="shrug" expression="shocked" talk={1} />
          <Steam x={-150} y={-560} />
          <Steam x={150} y={-560} s={0.9} />
        </g>
      </g>
    </svg>
    <WordCaption text="wasting" />
  </AbsoluteFill>
);

const Signature = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #0f1b33 0%, #1d3a66 100%)'}}>
    <svg width={1080} height={1920}>
      <g transform="translate(540 1450) scale(3.2)">
        <Jar id="sj" fill={0.86} freeze={0.6} falseColour frost={0.5} />
        <GapBracket gapTop={-286} gapBottom={-248 - 0.09 * 0.6 * 232} x={104} />
      </g>
    </svg>
    <Chip text="−12 °C" top={180} />
    <Chip text="11:00 PM" top={180} right={420} bg="#1e2140" fg="#a9c8ff" />
    <WordCaption text="barely" />
  </AbsoluteFill>
);

const Payoff = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <g transform="translate(-420 -1050) scale(1.9)">
        <ColdStore id="p" shelves="dev" freeze={1} devCrack={1} devBurst={[0.15, 0.55, 1, 0.3, 0.8, 0.45, 0.9]} dark={0.1} />
      </g>
    </svg>
    <WordCaption text="crack" />
  </AbsoluteFill>
);

export const StyleP01: React.FC = () => {
  const f = useCurrentFrame();
  return [<Hook key={0} />, <Conflict key={1} />, <Signature key={2} />, <Payoff key={3} />][Math.min(3, f)];
};
