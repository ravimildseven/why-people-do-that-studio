import React from 'react';
import {Freeze, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK} from '../kit/Person';

// Acting clips (library/CLIPS.md) inside the kinetic layout.
// Clips are 1080×1920, 30 fps, 150 frames; the character's head sits near (540, 800).
// A clip plays from `from`; if the scene runs longer it holds on its last usable frame (`maxFrames`).

const CLIP_FRAMES = 150;

const ClipVideo: React.FC<{clip: string; maxFrames?: number; style?: React.CSSProperties}> = ({clip, maxFrames = CLIP_FRAMES, style}) => {
  const f = useCurrentFrame();
  const last = Math.min(CLIP_FRAMES, maxFrames) - 1;
  const video = <OffthreadVideo src={staticFile(`clips/${clip}.mp4`)} muted style={style} />;
  return f >= last ? <Freeze frame={last}>{video}</Freeze> : video;
};

// The whole clip, scaled and placed, with soft edges so it melts into the navy background.
export const ClipFigure: React.FC<{clip: string; from: number; left: number; top: number; scale: number; maxFrames?: number}> = ({clip, from, left, top, scale, maxFrames}) => (
  <Sequence from={from} layout="none">
    <div
      style={{
        position: 'absolute', left, top, width: 1080 * scale, height: 1920 * scale,
        WebkitMaskImage: 'radial-gradient(ellipse 48% 46% at 50% 50%, #000 62%, transparent 100%)',
        maskImage: 'radial-gradient(ellipse 48% 46% at 50% 50%, #000 62%, transparent 100%)',
      }}
    >
      <ClipVideo clip={clip} maxFrames={maxFrames} style={{width: '100%', height: '100%'}} />
    </div>
  </Sequence>
);

// Head-and-shoulders of the clip inside a round badge with an ink ring (pops in with a spring).
export const ClipBadge: React.FC<{clip: string; from: number; cx: number; cy: number; r: number; maxFrames?: number; bg?: string}> = ({clip, from, cx, cy, r, maxFrames, bg = '#1b2045'}) => (
  <Sequence from={from} layout="none">
    <BadgeInner clip={clip} cx={cx} cy={cy} r={r} maxFrames={maxFrames} bg={bg} />
  </Sequence>
);

const BadgeInner: React.FC<{clip: string; cx: number; cy: number; r: number; maxFrames?: number; bg: string}> = ({clip, cx, cy, r, maxFrames, bg}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 11, stiffness: 180}});
  // frame the head and shoulders: region centred at (540, 930), ~880 px wide
  const k = (2 * r) / 880;
  return (
    <div style={{position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, transform: `scale(${s})`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: bg}}>
        <div style={{position: 'absolute', left: r - 540 * k, top: r - 930 * k, width: 1080 * k, height: 1920 * k}}>
          <ClipVideo clip={clip} maxFrames={maxFrames} style={{width: '100%', height: '100%'}} />
        </div>
      </div>
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `10px solid ${INK}`}} />
    </div>
  );
};
