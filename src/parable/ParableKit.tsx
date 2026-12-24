import React from 'react';
import {spring, useCurrentFrame} from 'remotion';
import {INK, Look} from '../kit/Person';
import {RigFigure, Key, Gesture} from '../kinetic/RigActor';

// Shared pieces for parables from P03 on (P02 keeps its own copies so its render never changes).

export const Fig: React.FC<{look: Look; id: string; x: number; y?: number; s?: number; keys: Key[]; g?: Gesture[]; talk?: number; seed?: number; rot?: number}> = ({look, id, x, y = 1520, s = 1.2, keys, g, talk, seed, rot = 0}) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    <RigFigure look={look} id={id} x={x} y={y} s={s} keys={keys} gestures={g} talk={talk} seed={seed} />
  </g>
);
export const k1 = (pose: Key['pose'], e: Key['e']): Key[] => [{at: 0, pose, e}];

// top-right chip (clock, temperature), kept left of the Shorts UI (x 930)
export const Chip: React.FC<{text: string; right?: number; top?: number; bg?: string; fg?: string}> = ({text, right = 170, top = 170, bg = '#0f1b33', fg = '#9fd3ff'}) => (
  <div style={{position: 'absolute', right, top, background: bg, color: fg, fontFamily: 'InterBlack', fontSize: 52, padding: '10px 26px 6px', borderRadius: 18, border: `5px solid ${INK}`}}>{text}</div>
);

// big yellow line for the thumbnail hold and the hook
export const TitleHint: React.FC<{text: string; opacity: number; top?: number; size?: number}> = ({text, opacity, top = 250, size = 96}) => (
  <div style={{position: 'absolute', left: 40, right: 150, top, textAlign: 'center', fontFamily: 'InterBlack', fontSize: size, lineHeight: 1.05, opacity}}>
    <span style={{position: 'absolute', left: 0, right: 0, color: INK, WebkitTextStroke: `20px ${INK}`, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.35))'}}>{text}</span>
    <span style={{position: 'relative', color: '#ffd166'}}>{text}</span>
  </div>
);

// dark fact card, kept inside x 70–930; pops in at `from`
export const StatCard: React.FC<{from: number; big: string; bigSize?: number; label?: string; small?: string; source: string; top?: number}> = ({from, big, bigSize = 170, label, small, source, top = 300}) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const s = spring({frame: f - from, fps: 30, config: {damping: 13, stiffness: 200}});
  return (
    <div style={{position: 'absolute', left: 70, width: 860, top, background: 'rgba(16,18,42,0.94)', border: `6px solid ${INK}`, borderRadius: 40, padding: '34px 40px 30px', boxSizing: 'border-box', transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), textAlign: 'center'}}>
      <div style={{fontFamily: 'InterBlack', fontSize: bigSize, lineHeight: 1, color: '#ffd166', letterSpacing: bigSize > 120 ? -4 : -1}}>{big}</div>
      {label && <div style={{fontFamily: 'InterBlack', fontSize: 62, lineHeight: 1.05, color: '#ffffff', marginTop: 10, textTransform: 'uppercase'}}>{label}</div>}
      {small && <div style={{fontFamily: 'InterSB', fontSize: 36, lineHeight: 1.25, color: '#c9d3e8', marginTop: 16}}>{small}</div>}
      <div style={{fontFamily: 'InterSB', fontSize: 28, color: '#8f9bb8', marginTop: 16}}>{source}</div>
    </div>
  );
};

export const Sparkle: React.FC<{x: number; y: number; t: number; i: number; s?: number}> = ({x, y, t, i, s = 1}) => {
  const k = s * (0.4 + 0.6 * Math.abs(Math.sin(t / 8 + i)));
  return <path d="M 0 -40 L 10 -10 L 40 0 L 10 10 L 0 40 L -10 10 L -40 0 L -10 -10 Z" fill="#ffffff" stroke={INK} strokeWidth={4} transform={`translate(${x} ${y}) scale(${k})`} />;
};

export const Tick: React.FC<{ok: boolean; s?: number}> = ({ok, s = 1}) => (
  <g transform={`scale(${s})`}>
    <circle r={46} fill={ok ? '#3fae6a' : '#e5484d'} stroke={INK} strokeWidth={6} />
    {ok ? <path d="M -22 2 L -6 18 L 24 -16" fill="none" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />}
  </g>
);

// clock-chip text for a float hour (22.5 → "10:30 PM")
export const clockText = (h: number) => {
  const hh = Math.floor(h) % 24;
  const mm = Math.floor((h % 1) * 60 / 5) * 5;
  const ap = hh >= 12 ? 'PM' : 'AM';
  return `${hh % 12 === 0 ? 12 : hh % 12}:${String(mm).padStart(2, '0')} ${ap}`;
};
