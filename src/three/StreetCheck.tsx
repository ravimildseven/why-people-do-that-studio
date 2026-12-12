import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Layer3D, cam, Cam, Lights} from './kit';
import {Street, World} from './Street';

// Dev-only still for checking the P04 street from any camera: npx remotion still ... T3D-Street --props='{...}'
export type StreetCheckProps = {c?: Cam; w?: Partial<World>; L?: Partial<Lights>};
export const DAY: Lights = {sky: '#fff3dc', ground: '#b5835a', hemi: 1.6, sun: '#fff1d6', sunI: 3.0, sunPos: [-18, 30, 14], fog: '#f2dcc0', fogNear: 60, fogFar: 170, bg: '#9fd3f2'};
export const StreetCheck: React.FC<StreetCheckProps> = ({c, w, L}) => {
  const f = useCurrentFrame();
  const C = c ?? cam([14, 14, 30], [2, 4, 0], 50);
  const W: World = {t: f, paint: 0.5, others: 0, heat: 0, devWhite: 0, cut: 0, heatDown: 0, ice: null, night: 0, sun: 'high', paintTub: true, ...w};
  return (
    <AbsoluteFill>
      <Layer3D c={C} L={{...DAY, ...L}} layer="back" front={[]}><Street w={W} /></Layer3D>
    </AbsoluteFill>
  );
};
