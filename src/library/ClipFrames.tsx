import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, Expression, Pose, Look} from '../kit/Person';
import {MIKA, DEV, AAJI} from '../cast';
import {K} from '../kinetic/Design';

// Start (and end) frames for AI-animated clips (SJinn / Kling 4 Frames).
// Each frame of composition "ClipFrames" is one pose: the character from the knees up on the channel's navy
// background, so the generated clip drops straight into the kinetic-type layout. Clip list: library/CLIPS.md.

export type ClipFrame = {id: string; look: Look; pose: Pose; expression: Expression};
export const CLIP_FRAMES: ClipFrame[] = [
  {id: 'M01-yawn', look: MIKA, pose: 'rest', expression: 'tired'},
  {id: 'M02-scroll-doze', look: MIKA, pose: 'phone', expression: 'scrollZombie'},
  {id: 'M03-realise', look: MIKA, pose: 'rest', expression: 'neutral'},
  {id: 'M04-forgot', look: MIKA, pose: 'think', expression: 'curious'},
  {id: 'M05-wave', look: MIKA, pose: 'wave', expression: 'happy'},
  {id: 'M06-laugh', look: MIKA, pose: 'rest', expression: 'happy'},
  {id: 'M07-guilty', look: MIKA, pose: 'shrug', expression: 'guilty'},
  {id: 'M08-idea', look: MIKA, pose: 'think', expression: 'curious'},
  {id: 'M09-sigh', look: MIKA, pose: 'rest', expression: 'tired'},
  {id: 'M10-phone-down', look: MIKA, pose: 'phone', expression: 'neutral'},
  {id: 'M11-talk', look: MIKA, pose: 'rest', expression: 'neutral'},
  {id: 'M12-sideeye', look: MIKA, pose: 'rest', expression: 'sideEye'},
  {id: 'D01-shrug', look: DEV, pose: 'shrug', expression: 'sideEye'},
  {id: 'D02-laugh', look: DEV, pose: 'rest', expression: 'happy'},
  {id: 'D03-wave', look: DEV, pose: 'wave', expression: 'happy'},
  {id: 'D04-think', look: DEV, pose: 'think', expression: 'curious'},
  {id: 'A01-think', look: AAJI, pose: 'think', expression: 'curious'},
  {id: 'A02-laugh', look: AAJI, pose: 'rest', expression: 'happy'},
  {id: 'A03-wave', look: AAJI, pose: 'wave', expression: 'happy'},
  {id: 'A04-tsk', look: AAJI, pose: 'rest', expression: 'sideEye'},
];

export const ClipFrames: React.FC = () => {
  const f = useCurrentFrame();
  const c = CLIP_FRAMES[Math.min(CLIP_FRAMES.length - 1, f)];
  const s = 2.3; // character scale: head near y 800, knees at the bottom edge
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${K.night1} 0%, ${K.night2} 100%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="cfglow">
            <stop offset="0" stopColor={K.blue} stopOpacity={0.28} />
            <stop offset="1" stopColor={K.blue} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={540} cy={900} r={700} fill="url(#cfglow)" />
        <g transform={`translate(540 ${800 + 468 * s}) scale(${s})`}>
          <Person look={c.look} idPrefix={'cf' + f} pose={c.pose} expression={c.expression} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
