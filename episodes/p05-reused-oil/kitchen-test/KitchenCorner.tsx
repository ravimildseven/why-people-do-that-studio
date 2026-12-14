import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cam, Layer3D, Lights, V3, cam, project, pxHeight} from '../../../src/three/kit';
import {RigFigure, Key} from '../../../src/kinetic/RigActor';
import {AAJI, DEV} from '../../../src/cast';
import type {Look} from '../../../src/kit/Person';
import {GlbModel} from './GlbModel';

// Aaji's kitchen corner (P05 set test). Geometry: sculta/kitchen.sculta → public/kitchen-test/kitchen.glb (Sculta).
// Look, light and camera: our three.js kit (toon ramp + ink hulls), same as P04. The 2D cast is never rebuilt here;
// `cast` only drops the locked rigs in to check how the set sits behind them.
// Room (three.js coords, y up): floor x −1.59…1.35, z −1.59 (back wall) … +1.2 (open front). Counter top y 0.91,
// counter front z −0.83. Jars at x −0.43 (fresh) and −0.11 (dark), z −1.0. Stove x 0.62.

export type View = 'iso' | 'front' | 'side' | 'overview';
export type KitchenProps = {view: View; transparent?: boolean; cast?: boolean};

export const KITCHEN_LIGHT: Lights = {sky: '#fff0d6', ground: '#c98a5c', hemi: 1.2, sun: '#ffe0ad', sunI: 1.75, sunPos: [3.2, 6, 5], fog: '#f2dcb8', fogNear: 80, fogFar: 160, bg: '#f2dcb8', shadowSize: 4};

export const VIEWS: Record<View, Cam> = {
  iso: cam([3.15, 2.95, 4.95], [-0.38, 1.05, -0.55], 42),
  front: cam([-0.08, 1.5, 5.5], [-0.08, 1.2, -0.6], 40),
  side: cam([4.9, 1.6, -0.05], [-0.9, 1.25, -0.05], 40),
  overview: cam([5.6, 4.9, 7.6], [-0.1, 1.0, -0.2], 40),
};

// placement check only: two-shots with Aaji and Dev flanking the jars. Camera and spots were solved numerically so the
// jars stay clear between them, faces stay left of x 930 and feet above y 1470 (tools note in NOTES.md).
type Char = {look: Look; id: string; at: V3; keys: Key[]};
const two = (a: V3, d: V3): Char[] => [
  {look: AAJI, id: 'ka', at: a, keys: [{at: 0, pose: 'rest', e: 'neutral'}]},
  {look: DEV, id: 'kd', at: d, keys: [{at: 0, pose: 'rest', e: 'happy'}]},
];
export const CAST_SHOTS: Partial<Record<View, {c: Cam; chars: Char[]}>> = {
  iso: {c: cam([1.6, 3.1, 6.6], [0.1, 0.98, -0.5], 40), chars: two([-0.55, 0, 0.8], [0.85, 0, 0.5])},
  front: {c: cam([-0.1, 1.6, 7.4], [-0.1, 1.02, -0.6], 40), chars: two([-0.98, 0, -0.25], [0.42, 0, -0.25])},
};
const CharFig: React.FC<{ch: Char; c: Cam}> = ({ch, c}) => {
  const p = project(ch.at, c);
  if (!p.ok) return null;
  const s = pxHeight(ch.at, 1.9, c) / 720;
  return <RigFigure look={ch.look} id={ch.id} x={p.x} y={p.y} s={s} keys={ch.keys} />;
};

export const KitchenCorner: React.FC<KitchenProps> = ({view, transparent, cast}) => {
  const shot = cast ? CAST_SHOTS[view] : undefined;
  const c = shot ? shot.c : VIEWS[view];
  const chars = shot ? [...shot.chars].sort((a, b) => a.at[2] - b.at[2]) : [];
  return (
    <AbsoluteFill>
      {/* the "front" layer is the kit's alpha canvas: no background, so the PNG keeps transparency */}
      <Layer3D c={c} L={KITCHEN_LIGHT} layer={transparent ? 'front' : 'back'} front={[]}>
        <GlbModel file="kitchen-test/kitchen.glb" outline={view === 'overview' ? 0.011 : 0.008} noOutline={/glass|sky|grout/} />
      </Layer3D>
      {chars.length > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {chars.map((ch) => <CharFig key={ch.id} ch={ch} c={c} />)}
        </svg>
      )}
    </AbsoluteFill>
  );
};
