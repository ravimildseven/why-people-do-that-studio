import React from 'react';
import {Solid, Tag, V3} from './kit';

// Laundry corner (P06): dryer in the middle, washer on the left, vent pipe up the wall, a window for the season.
// Metres, y up, z toward the camera. Wrap 'machine' goes to the FRONT layer when people stand behind it.
export const D = {x: 0, w: 0.74, h: 0.92, z0: -1.0, z1: -0.36}; // dryer box
export const DOOR: V3 = [0, 0.42, D.z1];
export const DOOR_R = 0.23;
export const SLOT: V3 = [0, D.h, -0.5]; // where the lint screen slides in
export const PIPE = {x: 0.27, z: -0.78, r: 0.065, y1: 1.86};
export const WINDOW = {x0: -1.12, x1: -0.5, y0: 1.2, y1: 1.85, z: -1.17};
// cutaway: the drum, the air channel above it and the lint screen standing edge-on in the channel
export const DRUM: V3 = [-0.05, 0.37, -0.5];
export const DRUM_R = 0.255;
export const CH = {y0: 0.69, y1: 0.885, open: -0.24, screen: 0.12};
const cz = (D.z0 + D.z1) / 2, dz = D.z1 - D.z0;

const BODY = '#f3eee1', TRIM = '#cfc8b8', STEEL = '#aab4ba', DARK = '#333d49';
const FACE: V3 = [Math.PI / 2, 0, 0];

const Shell: React.FC<{x: number}> = ({x}) => (
  <group>
    <Solid kind="box" dims={[D.w, D.h - 0.04, dz]} color={BODY} position={[x, D.h / 2 + 0.02, cz]} />
    <Solid kind="box" dims={[D.w + 0.02, 0.035, dz + 0.03]} color="#fbf7ec" position={[x, D.h - 0.017, cz]} />
    <Solid kind="box" dims={[D.w - 0.02, 0.11, 0.02]} color={TRIM} position={[x, 0.815, D.z1 + 0.008]} />
    <Solid kind="cyl" dims={[DOOR_R + 0.045, DOOR_R + 0.045, 0.04, 32]} color={STEEL} position={[x, DOOR[1], D.z1 + 0.015]} rotation={FACE} />
    <Solid kind="cyl" dims={[DOOR_R, DOOR_R, 0.03, 32]} color={DARK} position={[x, DOOR[1], D.z1 + 0.035]} rotation={FACE} />
    <Solid kind="cyl" dims={[0.036, 0.036, 0.04, 18]} color={DARK} position={[x + 0.27, 0.815, D.z1 + 0.03]} rotation={FACE} />
    <Solid kind="cyl" dims={[0.022, 0.022, 0.03, 16]} color="#e8a93a" position={[x + 0.17, 0.815, D.z1 + 0.025]} rotation={FACE} />
  </group>
);
const Cutaway: React.FC = () => (
  <group>
    <Solid kind="box" dims={[D.w, D.h, 0.03]} color="#59656f" position={[0, D.h / 2, D.z0 + 0.1]} />
    {[-1, 1].map((s) => <Solid key={s} kind="box" dims={[0.035, D.h, dz]} color={BODY} position={[s * (D.w / 2 - 0.017), D.h / 2, cz]} />)}
    <Solid kind="box" dims={[D.w, 0.035, dz]} color="#fbf7ec" position={[0, D.h - 0.017, cz]} />
    <Solid kind="box" dims={[D.w, 0.05, dz]} color={BODY} position={[0, 0.025, cz]} />
    {/* channel floor, open on the left where the drum's air rises */}
    <Solid kind="box" dims={[0.44, 0.02, dz - 0.2]} color={STEEL} position={[0.105, CH.y0 - 0.012, cz + 0.02]} />
    <Solid kind="cyl" dims={[DRUM_R + 0.025, DRUM_R + 0.025, 0.06, 40]} color={STEEL} position={DRUM} rotation={FACE} />
    <Solid kind="cyl" dims={[DRUM_R, DRUM_R, 0.02, 40]} color="#46525d" position={[DRUM[0], DRUM[1], DRUM[2] + 0.035]} rotation={FACE} />
    {/* the screen itself: thin, edge-on */}
    <Solid kind="box" dims={[0.012, CH.y1 - CH.y0, 0.3]} color="#e8a93a" position={[CH.screen + 0.006, (CH.y0 + CH.y1) / 2, -0.6]} />
  </group>
);

export const Laundry: React.FC<{cut?: boolean; shake?: number; pipeGhost?: boolean; sky?: string}> = ({cut, shake = 0, pipeGhost, sky = '#bcd3e6'}) => {
  const W = WINDOW, wx = (W.x0 + W.x1) / 2, wy = (W.y0 + W.y1) / 2, ww = W.x1 - W.x0, wh = W.y1 - W.y0;
  return (
    <group>
      {/* room */}
      <Solid kind="box" dims={[5, 0.1, 5]} color="#cfc3ae" position={[0, -0.05, 1.2]} outline={false} />
      {Array.from({length: 40}).map((_, i) => {
        const cx = (i % 8) - 3.5, cy = Math.floor(i / 8);
        return (i + cy) % 2 ? <Solid key={i} kind="box" dims={[0.5, 0.004, 0.5]} color="#a8b4b8" position={[cx * 0.5, 0.001, -0.95 + cy * 0.5]} outline={false} cast={false} /> : null;
      })}
      <Solid kind="box" dims={[5, 3.6, 0.1]} color="#efd9ad" position={[0, 1.8, -1.25]} />
      <Solid kind="box" dims={[5, 1.08, 0.02]} color="#6b8fae" position={[0, 0.54, -1.19]} outline={false} />
      <Solid kind="box" dims={[5, 0.04, 0.04]} color="#f3e9d2" position={[0, 1.09, -1.18]} />
      {/* window */}
      <Solid kind="box" dims={[ww + 0.1, wh + 0.1, 0.05]} color="#f7f1e3" position={[wx, wy, -1.19]} />
      <Solid kind="box" dims={[ww, wh, 0.01]} color={sky} position={[wx, wy, -1.162]} basic outline={false} cast={false} />
      <Solid kind="box" dims={[ww + 0.18, 0.04, 0.14]} color="#f7f1e3" position={[wx, W.y0 - 0.06, -1.14]} />
      {/* shelf with plain bottles and towels */}
      <Solid kind="box" dims={[0.9, 0.04, 0.24]} color="#a5673f" position={[0.98, 1.42, -1.07]} />
      {[['#c94f4f', 0.66, 0.2], ['#e8a93a', 0.8, 0.26], ['#f3eee1', 0.93, 0.17]].map(([c, x, h], i) => (
        <group key={i}>
          <Solid kind="box" dims={[0.1, h as number, 0.09]} color={c as string} position={[x as number, 1.44 + (h as number) / 2, -1.05]} />
          <Solid kind="cyl" dims={[0.025, 0.025, 0.04, 12]} color={DARK} position={[x as number, 1.46 + (h as number), -1.05]} />
        </group>
      ))}
      {['#d98b6a', '#f3eee1', '#6b8fae'].map((c, i) => <Solid key={c} kind="box" dims={[0.26, 0.055, 0.18]} color={c} position={[1.2, 1.468 + i * 0.058, -1.06]} />)}
      {/* vent pipe: up from the dryer, then into the wall */}
      <Solid kind="cyl" dims={[PIPE.r, PIPE.r, PIPE.y1 - D.h, 20]} color="#c3cacd" position={[PIPE.x, (PIPE.y1 + D.h) / 2, PIPE.z]} opacity={pipeGhost ? 0.3 : undefined} />
      {!pipeGhost && Array.from({length: 7}).map((_, i) => <Solid key={i} kind="cyl" dims={[PIPE.r + 0.008, PIPE.r + 0.008, 0.02, 20]} color="#9ca7ad" position={[PIPE.x, D.h + 0.07 + i * 0.13, PIPE.z]} />)}
      <Solid kind="sphere" dims={[PIPE.r + 0.012, 18, 14]} color="#c3cacd" position={[PIPE.x, PIPE.y1, PIPE.z]} />
      <Solid kind="cyl" dims={[PIPE.r, PIPE.r, 0.42, 20]} color="#c3cacd" position={[PIPE.x, PIPE.y1, PIPE.z - 0.21]} rotation={FACE} />
      <Solid kind="cyl" dims={[PIPE.r + 0.05, PIPE.r + 0.05, 0.02, 24]} color="#9ca7ad" position={[PIPE.x, PIPE.y1, -1.18]} rotation={FACE} />
      <Tag id="machine">
        <group position={[shake, 0, 0]}>
          {cut ? <Cutaway /> : <Shell x={0} />}
          {!cut && <Solid kind="box" dims={[0.5, 0.012, 0.06]} color={DARK} position={[SLOT[0], D.h + 0.004, SLOT[2]]} outline={false} />}
        </group>
        <Shell x={-0.8} />
        {/* cupboard on the right, same height: whoever stands at the right is behind it */}
        <Solid kind="box" dims={[1.1, D.h - 0.04, dz]} color="#7fa39a" position={[0.94, D.h / 2 - 0.02, cz]} />
        <Solid kind="box" dims={[1.12, 0.04, dz + 0.04]} color="#a5673f" position={[0.94, D.h - 0.02, cz]} />
        <Solid kind="box" dims={[0.44, 0.7, 0.02]} color="#93b5ab" position={[0.64, 0.45, D.z1 + 0.006]} />
        <Solid kind="cyl" dims={[0.018, 0.018, 0.04, 12]} color="#e8a93a" position={[0.8, 0.66, D.z1 + 0.03]} rotation={FACE} />
        {/* laundry basket on the washer */}
        <Solid kind="box" dims={[0.46, 0.2, 0.32]} color="#d9a765" position={[-0.88, D.h + 0.1, -0.66]} />
        <Solid kind="sphere" dims={[0.13, 14, 10]} color="#c94f4f" position={[-0.98, D.h + 0.2, -0.66]} />
        <Solid kind="sphere" dims={[0.12, 14, 10]} color="#f3eee1" position={[-0.8, D.h + 0.2, -0.64]} />
      </Tag>
    </group>
  );
};
