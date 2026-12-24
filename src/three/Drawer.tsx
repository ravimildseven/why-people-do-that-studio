import React from 'react';
import {Solid, Tag, V3} from './kit';

// P08 sets (metres, y up, z toward the camera): Aaji's hall with the drawer, a small cafe, and a wall of drawers.
// People stand behind the sideboard / counter, which is tagged 'machine' and drawn in the FRONT layer.
export const S = {w: 2.6, h: 0.92, z0: -1.0, z1: -0.42};
export const DR = {w: 0.86, y0: 0.6, y1: 0.84, floor: 0.745, max: 0.44}; // the open drawer
export const inDrawer = (x: number, z: number, open = DR.max): V3 => [x, DR.floor + 0.05, S.z1 + open - DR.max + z];
const cz = (S.z0 + S.z1) / 2, dz = S.z1 - S.z0;
const WOOD = '#a5673f', WOODD = '#7d4a2c', BRASS = '#e8a93a', DARK = '#333d49', CREAM = '#f3eee1';
const FACE: V3 = [Math.PI / 2, 0, 0];

const Floor: React.FC<{c?: string}> = ({c = '#b98a5e'}) => <Solid kind="box" dims={[6, 0.1, 5]} color={c} position={[0, -0.05, 1.2]} outline={false} />;
const Wall: React.FC<{c: string; low: string}> = ({c, low}) => (
  <group>
    <Solid kind="box" dims={[6, 3.8, 0.1]} color={c} position={[0, 1.9, -1.35]} />
    <Solid kind="box" dims={[6, 1.0, 0.02]} color={low} position={[0, 0.5, -1.29]} outline={false} />
    <Solid kind="box" dims={[6, 0.04, 0.04]} color={CREAM} position={[0, 1.01, -1.28]} />
  </group>
);

// what lives in a junk drawer (no lettering on anything)
const Junk: React.FC<{z: number; cards?: boolean; red?: boolean}> = ({z, cards, red}) => (
  <group position={[0, 0, z]}>
    <Solid kind="box" dims={[0.34, 0.05, 0.24]} color="#e9dcc3" position={[-0.22, DR.floor, 0.18]} rotation={[0, 0.12, 0]} />
    <Solid kind="box" dims={[0.26, 0.05, 0.2]} color="#c3cacd" position={[0.24, DR.floor, 0.2]} rotation={[0, -0.2, 0]} />
    <Solid kind="cyl" dims={[0.018, 0.018, 0.1, 12]} color="#3f8f86" position={[0.36, DR.floor + 0.04, 0.12]} rotation={[0, 0.5, Math.PI / 2]} />
    <Solid kind="cyl" dims={[0.018, 0.018, 0.1, 12]} color="#c94f4f" position={[0.33, DR.floor + 0.04, 0.3]} rotation={[0, -0.4, Math.PI / 2]} />
    <Solid kind="sphere" dims={[0.036, 14, 10]} color={BRASS} position={[-0.37, DR.floor + 0.055, 0.1]} />
    <Solid kind="box" dims={[0.1, 0.03, 0.07]} color="#8a6aa8" position={[-0.33, DR.floor + 0.04, 0.33]} rotation={[0, 0.5, 0]} />
    {cards && <Solid kind="box" dims={[0.19, 0.008, 0.12]} color="#4f7fb0" position={[-0.16, DR.floor + 0.035, 0.27]} rotation={[0, 0.35, 0.04]} />}
    {cards && <Solid kind="box" dims={[0.19, 0.008, 0.12]} color="#4f9a6a" position={[0.18, DR.floor + 0.035, 0.31]} rotation={[0, -0.5, -0.05]} />}
    {red && (
      <group position={[0.0, DR.floor + 0.052, 0.2]} rotation={[0.05, 0.22, 0]}>
        <Solid kind="box" dims={[0.24, 0.008, 0.15]} color="#cf3f45" />
        <Solid kind="box" dims={[0.024, 0.01, 0.15]} color="#f2b632" position={[-0.055, 0.001, 0]} outline={false} />
        <Solid kind="box" dims={[0.24, 0.01, 0.024]} color="#f2b632" position={[0, 0.001, 0]} outline={false} />
        <Solid kind="sphere" dims={[0.024, 12, 10]} color="#ffd76a" position={[-0.082, 0.012, 0]} scale={[1, 0.5, 0.8]} />
        <Solid kind="sphere" dims={[0.024, 12, 10]} color="#ffd76a" position={[-0.028, 0.012, 0]} scale={[1, 0.5, 0.8]} />
      </group>
    )}
  </group>
);

export const Hall: React.FC<{open?: number; oldCards?: boolean; red?: boolean}> = ({open = DR.max, oldCards = true, red}) => {
  const zf = S.z1 + open, h = DR.y1 - DR.y0;
  return (
    <group>
      <Floor />
      <Wall c="#e3c59a" low="#8c5f6b" />
      {/* picture frames without pictures of anyone: just hills and sun */}
      <Solid kind="box" dims={[0.5, 0.62, 0.05]} color={WOODD} position={[-1.12, 1.62, -1.27]} />
      <Solid kind="box" dims={[0.4, 0.52, 0.02]} color="#bcd3e6" position={[-1.12, 1.62, -1.24]} outline={false} />
      <Solid kind="box" dims={[0.4, 0.18, 0.01]} color="#6b9a7a" position={[-1.12, 1.45, -1.225]} outline={false} />
      {/* small tree: it is just after Christmas */}
      <Solid kind="cone" dims={[0.24, 0.42, 14]} color="#3f7a5a" position={[1.02, 1.24, -1.0]} />
      <Solid kind="cone" dims={[0.18, 0.36, 14]} color="#4a8a67" position={[1.02, 1.46, -1.0]} />
      <Solid kind="sphere" dims={[0.045, 12, 10]} color={BRASS} position={[1.02, 1.67, -1.0]} />
      {[[0.9, 1.14, '#c94f4f'], [1.1, 1.2, '#e8a93a'], [0.98, 1.34, '#e8a93a'], [1.08, 1.46, '#c94f4f']].map(([x, y, c], i) => <Solid key={i} kind="sphere" dims={[0.028, 10, 8]} color={c as string} position={[x as number, y as number, -0.82 - 0.02 * i]} />)}
      <Tag id="machine">
        <Solid kind="box" dims={[S.w, S.h - 0.05, dz]} color={WOOD} position={[0, (S.h - 0.05) / 2, cz]} />
        <Solid kind="box" dims={[S.w + 0.06, 0.05, dz + 0.05]} color="#c07f4f" position={[0, S.h - 0.025, cz]} />
        {/* closed drawers and doors */}
        {[-0.92, 0.92].map((x) => (
          <group key={x}>
            <Solid kind="box" dims={[0.72, 0.24, 0.02]} color="#b5744a" position={[x, 0.72, S.z1 + 0.008]} />
            <Solid kind="sphere" dims={[0.026, 12, 10]} color={BRASS} position={[x, 0.72, S.z1 + 0.04]} />
          </group>
        ))}
        {[-0.92, 0, 0.92].map((x) => (
          <group key={x}>
            <Solid kind="box" dims={[x ? 0.72 : 0.92, 0.42, 0.02]} color="#b5744a" position={[x, 0.31, S.z1 + 0.008]} />
            <Solid kind="sphere" dims={[0.024, 12, 10]} color={BRASS} position={[x, 0.42, S.z1 + 0.04]} />
          </group>
        ))}
        <Solid kind="box" dims={[DR.w, h, 0.02]} color={DARK} position={[0, (DR.y0 + DR.y1) / 2, S.z1 + 0.004]} outline={false} />
        {open > 0.03 && (
          <group>
            <Solid kind="box" dims={[DR.w, 0.02, open]} color="#c99a6b" position={[0, DR.floor - 0.03, S.z1 + open / 2]} />
            {[-1, 1].map((s) => <Solid key={s} kind="box" dims={[0.025, h, open]} color="#c99a6b" position={[s * (DR.w / 2 - 0.012), (DR.y0 + DR.y1) / 2, S.z1 + open / 2]} />)}
            {open > 0.06 && <Junk z={zf - DR.max} cards={oldCards} red={red} />}
          </group>
        )}
        <Solid kind="box" dims={[DR.w + 0.04, h + 0.02, 0.035]} color="#c07f4f" position={[0, (DR.y0 + DR.y1) / 2, zf + 0.018]} />
        {[-0.22, 0.22].map((x) => <Solid key={x} kind="sphere" dims={[0.028, 12, 10]} color={BRASS} position={[x, (DR.y0 + DR.y1) / 2, zf + 0.055]} />)}
      </Tag>
    </group>
  );
};

const Cup: React.FC<{x: number; z: number; c: string}> = ({x, z, c}) => (
  <group position={[x, S.h, z]}>
    <Solid kind="cyl" dims={[0.095, 0.095, 0.014, 22]} color={CREAM} position={[0, 0.008, 0]} />
    <Solid kind="cyl" dims={[0.066, 0.045, 0.1, 20]} color={c} position={[0, 0.066, 0]} />
    <Solid kind="cyl" dims={[0.056, 0.056, 0.004, 20]} color="#9a5a2c" position={[0, 0.117, 0]} outline={false} />
    <Solid kind="sphere" dims={[0.022, 10, 8]} color={c} position={[0.078, 0.07, 0]} />
  </group>
);
export const TERMINAL: V3 = [0.02, S.h + 0.1, -0.52];
// tea 0–1: the cups slide in; cake 0–1: the cake slides in
export const Cafe: React.FC<{tea?: number; cake?: number; reader?: boolean}> = ({tea = 0, cake = 0, reader = true}) => (
  <group>
    <Floor c="#8c6a58" />
    <Wall c="#7fa39a" low="#4f6f78" />
    <Solid kind="box" dims={[1.5, 0.05, 0.22]} color={WOOD} position={[0.2, 1.98, -1.18]} />
    {[['#c94f4f', -0.36], ['#e8a93a', -0.14], ['#f3eee1', 0.1], ['#8a6aa8', 0.34], ['#c94f4f', 0.6], ['#e8a93a', 0.82]].map(([c, x], i) => (
      <group key={i}>
        <Solid kind="cyl" dims={[0.07, 0.07, 0.17 + 0.03 * (i % 3), 16]} color={c as string} position={[x as number, 2.09 + 0.015 * (i % 3), -1.17]} />
        <Solid kind="cyl" dims={[0.05, 0.05, 0.03, 16]} color={DARK} position={[x as number, 2.2 + 0.03 * (i % 3), -1.17]} />
      </group>
    ))}
    {[-1.0, 1.05].map((x) => (
      <group key={x}>
        <Solid kind="cyl" dims={[0.008, 0.008, 1.4, 6]} color={DARK} position={[x, 2.95, -0.95]} />
        <Solid kind="cone" dims={[0.17, 0.2, 18]} color="#e8a93a" position={[x, 2.2, -0.95]} />
      </group>
    ))}
    <Tag id="machine">
      <Solid kind="box" dims={[3, S.h - 0.05, dz]} color="#c07f4f" position={[0, (S.h - 0.05) / 2, cz]} />
      <Solid kind="box" dims={[3.1, 0.05, dz + 0.08]} color={CREAM} position={[0, S.h - 0.025, cz]} />
      {[-1.05, -0.35, 0.35, 1.05].map((x) => <Solid key={x} kind="box" dims={[0.6, 0.62, 0.02]} color="#b5744a" position={[x, 0.44, S.z1 + 0.008]} />)}
      {/* card reader: blank screen, blank keys */}
      {reader && <group position={[TERMINAL[0], S.h, TERMINAL[2]]} rotation={[0.5, 0, 0]}>
        <Solid kind="box" dims={[0.15, 0.07, 0.22]} color={DARK} position={[0, 0.05, 0]} />
        <Solid kind="box" dims={[0.11, 0.01, 0.08]} color="#8fd0b0" position={[0, 0.088, -0.05]} basic outline={false} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Solid key={i} kind="box" dims={[0.028, 0.012, 0.024]} color="#c3cacd" position={[-0.038 + (i % 3) * 0.038, 0.088, 0.03 + Math.floor(i / 3) * 0.036]} outline={false} />)}
      </group>}
      {tea > 0.01 && <Cup x={-0.47 - 1.3 * (1 - tea)} z={-0.53} c="#c94f4f" />}
      {tea > 0.01 && <Cup x={0.46 + 1.3 * (1 - tea)} z={-0.53} c="#3f8f86" />}
      {cake > 0.01 && (
        <group position={[(reader ? -0.22 : 0.02) - 1.6 * (1 - cake), S.h, -0.6]}>
          <Solid kind="cyl" dims={[0.17, 0.17, 0.016, 26]} color="#bcd3e6" position={[0, 0.01, 0]} />
          <Solid kind="cyl" dims={[0.13, 0.13, 0.06, 26]} color="#9a5a2c" position={[0, 0.05, 0]} />
          <Solid kind="cyl" dims={[0.134, 0.134, 0.022, 26]} color="#f7e3d0" position={[0, 0.09, 0]} />
          <Solid kind="cyl" dims={[0.13, 0.13, 0.05, 26]} color="#9a5a2c" position={[0, 0.125, 0]} />
          <Solid kind="cyl" dims={[0.136, 0.13, 0.03, 26]} color="#f7e3d0" position={[0, 0.163, 0]} />
          <Solid kind="sphere" dims={[0.034, 12, 10]} color="#c94f4f" position={[0, 0.205, 0]} />
        </group>
      )}
    </Tag>
  </group>
);

const CARD_COLS = ['#c94f4f', '#4f7fb0', '#4f9a6a', '#e8a93a', '#8a6aa8'];
const r = (i: number) => {
  const x = Math.sin(i * 91.7 + 17.3) * 9137.77;
  return x - Math.floor(x);
};
export const GRID = {nx: 9, ny: 15, w: 0.52, h: 0.3};
// a wall of drawers, some ajar with a forgotten card sticking out; amount 0–1 pops the cards up
export const DrawerWall: React.FC<{amount: number}> = ({amount}) => (
  <group>
    <Solid kind="box" dims={[GRID.nx * GRID.w + 0.4, GRID.ny * GRID.h + 0.3, 0.3]} color={WOODD} position={[0, 0, -0.17]} outline={false} />
    {Array.from({length: GRID.nx * GRID.ny}).map((_, i) => {
      const x = ((i % GRID.nx) - (GRID.nx - 1) / 2) * GRID.w, y = (Math.floor(i / GRID.nx) - (GRID.ny - 1) / 2) * GRID.h;
      const has = i === 67 || r(i) < 0.45;
      const k = has ? Math.min(1, Math.max(0, amount * 1.5 - (Math.hypot(x, y) / 2.6) * 0.5)) : 0;
      const o = 0.02 + (has ? 0.13 * k : 0);
      return (
        <group key={i} position={[x, y, 0]}>
          <Solid kind="box" dims={[GRID.w - 0.05, GRID.h - 0.05, 0.05]} color={i % 2 ? '#b5744a' : '#a5673f'} position={[0, 0, o]} />
          <Solid kind="sphere" dims={[0.022, 8, 6]} color={BRASS} position={[0, -0.02, o + 0.045]} outline={false} />
          {k > 0.05 && <Solid kind="box" dims={[0.25, 0.16, 0.008]} color={CARD_COLS[Math.floor(r(i + 40) * 5)]} position={[(r(i + 9) - 0.5) * 0.12, 0.03 + 0.12 * k, o - 0.06]} rotation={[0, 0, (r(i + 3) - 0.5) * 0.4]} />}
        </group>
      );
    })}
  </group>
);
