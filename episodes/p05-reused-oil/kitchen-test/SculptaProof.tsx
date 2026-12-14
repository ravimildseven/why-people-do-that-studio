import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Layer3D, Lights, Solid, cam} from '../../../src/three/kit';
import {GlbModel} from './GlbModel';

// Proof: props modelled in Sculta (sculta/props.sculta → public/kitchen-test/props.glb) rendered in the channel look.
const L: Lights = {sky: '#fff1d8', ground: '#c98a5c', hemi: 1.15, sun: '#ffe1b0', sunI: 1.7, sunPos: [3, 6, 5], fog: '#f6dcb0', fogNear: 60, fogFar: 120, bg: '#f6dcb0', shadowSize: 3};
const C = cam([0.29, 1.95, 3.7], [0.29, 1.05, -0.05], 40);

export const SculptaProof: React.FC<{hide?: string}> = ({hide}) => (
  <AbsoluteFill>
    <Layer3D c={C} L={L} layer="back" front={[]}>
      <Solid kind="box" dims={[3, 2.6, 0.12]} color="#f1e2c2" position={[0.3, 1.3, -0.55]} />
      <Solid kind="box" dims={[3, 0.34, 0.03]} color="#4f9c95" position={[0.3, 1.07, -0.48]} outline={false} />
      <Solid kind="box" dims={[2.4, 0.05, 0.75]} color="#f4ead6" position={[0.3, 0.875, -0.1]} />
      <Solid kind="box" dims={[2.36, 0.85, 0.7]} color="#3f8a86" position={[0.3, 0.425, -0.12]} />
      <GlbModel file="kitchen-test/props.glb" hide={hide ? new RegExp(hide) : undefined} position={[0, 0.9, 0.0]} />
    </Layer3D>
  </AbsoluteFill>
);
