import React from 'react';
import {INK} from '../kit/Person';

// Parable captions: 1–2 words, white with a thick dark outline and a soft shadow, centred at y ≈ 68.5% (1315 px),
// hard swap on each word. Cap height ≈ 62 px (font 86 px, Inter Display Black).
export const WordCaption: React.FC<{text: string; colour?: string}> = ({text, colour = '#ffffff'}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top: 1315 - 55, textAlign: 'center', fontFamily: 'InterBlack', fontSize: 86, lineHeight: 1.1}}>
    <span style={{position: 'absolute', left: 0, right: 0, color: INK, WebkitTextStroke: `18px ${INK}`, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.35))'}}>{text}</span>
    <span style={{position: 'relative', color: colour}}>{text}</span>
  </div>
);

// Split a narration line into caption chunks (1–2 words) timed by character share of the line.
export type Chunk = {text: string; from: number; to: number};
export const chunkLine = (text: string, start: number, frames: number): Chunk[] => {
  const words = text.split(' ');
  const groups: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    // pair a short word with the next one ("a jar", "of the"), otherwise one word per card
    if (next && w.replace(/[^\w']/g, '').length <= 3 && (w + ' ' + next).length <= 14) {
      groups.push(w + ' ' + next);
      i++;
    } else groups.push(w);
  }
  const total = groups.reduce((n, g) => n + g.length + 1, 0);
  let acc = 0;
  return groups.map((g) => {
    const from = start + Math.round((acc / total) * frames);
    acc += g.length + 1;
    const to = start + Math.round((acc / total) * frames);
    return {text: g.replace(/[,.]$/, ''), from, to};
  });
};

// Hint line: a small question/answer line at the top of the frame, below the Shorts top bar and the chips
// (chips sit at y 170–250). Same look as the captions (white, thick ink outline, soft shadow) but smaller, in Baloo.
// Kept left of the right-hand UI (x 930). `opacity` comes from the caller so it fades with its beat.
export const HintLine: React.FC<{text: string; opacity: number}> = ({text, opacity}) => (
  <div style={{position: 'absolute', left: 40, right: 150, top: 290, textAlign: 'center', fontFamily: 'Baloo', fontWeight: 800, fontSize: 58, lineHeight: 1.1, opacity, transform: `translateY(${(1 - opacity) * -12}px)`}}>
    <span style={{position: 'absolute', left: 0, right: 0, color: INK, WebkitTextStroke: `14px ${INK}`, filter: 'drop-shadow(0 5px 5px rgba(0,0,0,0.35))'}}>{text}</span>
    <span style={{position: 'relative', color: '#ffffff'}}>{text}</span>
  </div>
);
