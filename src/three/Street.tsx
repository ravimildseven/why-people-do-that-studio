import React from 'react';
import {Solid, Tag, Arrow, V3, lerpC} from './kit';

// P04 world: a street of flat-roofed two-storey houses. Aaji's house at x = 0, Dev's next door at x = 7.5.
// Houses face +z; the street runs along x in front of them. Units: metres.

export const HW = 7, HD = 9, STEP = 7.5; // house width, depth, spacing
export const FLOOR = 3.2; // storey height
export const H2 = 2 * FLOOR; // two-storey roof slab top
export const ROOF = H2 + 0.08; // walkable roof surface (paint layer on top of the slab)
export const AAJI_X = 0, DEV_X = STEP;
export const ICE_A = AAJI_X + 2.2, ICE_D = DEV_X - 2.2, ICE_Z = 3.0;
export const FRONT_Z = HD / 2; // facade plane

export const SUN_HIGH: V3 = [-40, 90, -90];
export const SUN_LOW: V3 = [-70, 30, -110];
export const CONCRETE = '#948e83';
export const DARK_ROOF = '#2f3238';
export const WHITE = '#f6f4ee';

export type World = {
  t: number; // frame, for loops
  paint: number; // Aaji's roof painted 0–1 (left → right strips)
  roller?: {x: number; z: number; hand: V3} | null;
  devWhite: number; // Dev painted his roof too (N21)
  others: number; // N21: the rest of the street turning white 0–1
  heat: number; // Dev's roof glowing 0–1
  rays?: {mode: 'both' | 'absorb' | 'reflect'; p: number} | null;
  cut: number; // 0/1: Aaji's and Dev's top floors shown as a cross-section
  heatDown: number; // heat arrows inside the cut 0–1
  ice: number | null; // melt progress 0–1 (null = no ice)
  night: number; // 0 day, 1 night (window glow, moon)
  sun: 'low' | 'high' | 'none';
  paintTub?: boolean;
};

// ------------------------------------------------------------------ house
type HouseSpec = {pid?: string; x: number; z?: number; wall: string; trim: string; floors?: number; roof?: string; tank?: boolean; stair?: boolean; face?: 1 | -1; detail?: boolean; flip?: number};

const Window: React.FC<{p: V3; night: number; seed: number; face: 1 | -1}> = ({p, night, seed, face}) => {
  const lit = night > 0.5 && seed % 3 !== 0;
  return (
    <group position={p} rotation={[0, face === 1 ? 0 : Math.PI, 0]}>
      <Solid kind="box" dims={[1.3, 1.5, 0.12]} color="#5b3a26" cast={false} />
      <Solid kind="box" dims={[1.05, 1.25, 0.14]} color={lit ? '#ffd27a' : night > 0.5 ? '#1d2747' : '#3c5a7a'} basic={lit} outline={false} cast={false} />
      {/* chajja (sunshade) */}
      <Solid kind="box" dims={[1.7, 0.1, 0.55]} color="#d8cfc0" position={[0, 0.95, 0.25]} />
    </group>
  );
};

const House: React.FC<HouseSpec & {w: World; cutMe?: boolean; roofEl?: React.ReactNode; interior?: React.ReactNode}> = ({pid = 'x', x, z = 0, wall, trim, floors = 2, roof = CONCRETE, tank = true, stair = true, face = 1, detail = true, w, cutMe = false, roofEl, interior}) => {
  const h = floors * FLOOR;
  const cut = cutMe && w.cut > 0.5;
  const fz = face * (HD / 2);
  const T = 0.25; // wall thickness
  return (
    <group position={[x, 0, z]}>
      {/* lower floors as one block */}
      <Solid kind="box" dims={[HW, h - FLOOR, HD]} color={wall} position={[0, (h - FLOOR) / 2, 0]} />
      {/* top floor: walls + slab so it can open as a cross-section */}
      <Solid kind="box" dims={[HW, FLOOR, T]} color={wall} position={[0, h - FLOOR / 2, -fz + face * T / 2]} />
      <Solid kind="box" dims={[T, FLOOR, HD]} color={wall} position={[-HW / 2 + T / 2, h - FLOOR / 2, 0]} />
      <Solid kind="box" dims={[T, FLOOR, HD]} color={wall} position={[HW / 2 - T / 2, h - FLOOR / 2, 0]} />
      {!cut && <Solid kind="box" dims={[HW, FLOOR, T]} color={wall} position={[0, h - FLOOR / 2, fz - face * T / 2]} />}
      {cut && interior}
      {/* roof slab (cut face darker) */}
      <Solid kind="box" dims={[HW + 0.1, 0.3, HD + 0.1]} color={cut ? '#8d8679' : trim} position={[0, h - 0.15, 0]} />
      {/* roof surface */}
      {roofEl ?? <Solid kind="box" dims={[HW - 0.4, 0.08, HD - 0.4]} color={roof} position={[0, h + 0.04, 0]} outline={false} />}
      {/* parapet */}
      <Tag id={pid}>
        <Solid kind="box" dims={[HW, 0.75, 0.2]} color={trim} position={[0, h + 0.375, fz - face * 0.1]} />
      </Tag>
      <Solid kind="box" dims={[HW, 0.75, 0.2]} color={trim} position={[0, h + 0.375, -fz + face * 0.1]} />
      <Solid kind="box" dims={[0.2, 0.75, HD]} color={trim} position={[-HW / 2 + 0.1, h + 0.375, 0]} />
      <Solid kind="box" dims={[0.2, 0.75, HD]} color={trim} position={[HW / 2 - 0.1, h + 0.375, 0]} />
      {/* stair room with a black water tank on top */}
      {stair && (
        <group position={[-HW / 2 + 1.5, h, -face * (HD / 2 - 1.5)]}>
          <Solid kind="box" dims={[2.6, 2.5, 2.6]} color={wall} position={[0, 1.25, 0]} />
          <Solid kind="box" dims={[2.8, 0.18, 2.8]} color={trim} position={[0, 2.59, 0]} />
          <Solid kind="box" dims={[0.95, 1.9, 0.08]} color="#6b4a32" position={[0.4, 0.95, face * 1.32]} />
          {tank && <Solid kind="cyl" dims={[0.62, 0.66, 1.25, 14]} color="#2a2b2e" position={[-0.2, 3.3, 0]} />}
        </group>
      )}
      {/* facade windows, sunshades, door */}
      {detail && Array.from({length: floors}).map((_, fl) => (
        <group key={fl}>
          {[-1.7, 1.7].map((wx, i) => <Window key={i} p={[wx, fl * FLOOR + 1.7, fz + face * 0.02]} night={w.night} seed={Math.round(x + fl * 7 + i * 3 + 30)} face={face} />)}
        </group>
      ))}
      {detail && <Solid kind="box" dims={[1.2, 2.2, 0.1]} color="#6b4a32" position={[0, 1.1, fz + face * 0.05]} cast={false} />}
    </group>
  );
};

// ------------------------------------------------------------------ Aaji's painted roof
const STRIPS = 10;
const PaintedRoof: React.FC<{p: number; h: number}> = ({p, h}) => {
  const iw = HW - 0.4, id = HD - 0.4, sw = iw / STRIPS;
  const n = p * STRIPS;
  return (
    <group position={[0, h + 0.04, 0]}>
      {Array.from({length: STRIPS}).map((_, i) => {
        const x = iw / 2 - sw * (i + 0.5); // painted from the Dev side (right) towards the left
        const fr = Math.min(1, Math.max(0, n - i));
        if (fr >= 1) return <Solid key={i} kind="box" dims={[sw, 0.08, id]} color={WHITE} position={[x, 0, 0]} outline={false} />;
        if (fr <= 0) return <Solid key={i} kind="box" dims={[sw, 0.08, id]} color={CONCRETE} position={[x, 0, 0]} outline={false} />;
        // the strip being painted: white from the back towards the front
        return (
          <group key={i}>
            <Solid kind="box" dims={[sw, 0.081, id * fr]} color={WHITE} position={[x, 0, -id / 2 + (id * fr) / 2]} outline={false} />
            <Solid kind="box" dims={[sw, 0.08, id * (1 - fr)]} color={CONCRETE} position={[x, 0, id / 2 - (id * (1 - fr)) / 2]} outline={false} />
          </group>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------ roof dressing
const Clothesline: React.FC<{t: number}> = ({t}) => (
  <group position={[1.0, ROOF, -1.0]}>
    <Solid kind="cyl" dims={[0.04, 0.04, 2.0, 6]} color="#5b3a26" position={[-2.2, 1.0, 0]} />
    <Solid kind="cyl" dims={[0.04, 0.04, 2.0, 6]} color="#5b3a26" position={[2.2, 1.0, 0]} />
    <Solid kind="box" dims={[4.4, 0.02, 0.02]} color="#1c1f1c" position={[0, 1.95, 0]} outline={false} />
    {[['#c4553b', -1.3], ['#3f8f86', 0], ['#f2a23a', 1.3]].map(([c, cx], i) => (
      <group key={i} position={[cx as number, 1.55, 0]} rotation={[0.12 * Math.sin(t / 14 + i), 0, 0]}>
        <Solid kind="box" dims={[1.0, 0.8, 0.03]} color={c as string} cast />
      </group>
    ))}
  </group>
);
const Tulsi: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Solid kind="box" dims={[0.55, 0.7, 0.55]} color="#c4553b" position={[0, 0.35, 0]} />
    <Solid kind="sphere" dims={[0.35, 8, 6]} color="#4f8a4a" position={[0, 0.95, 0]} scale={[1, 1.1, 1]} />
  </group>
);
const PaintTub: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Solid kind="cyl" dims={[0.26, 0.22, 0.4, 14]} color="#e8eef2" position={[0, 0.2, 0]} />
    <Solid kind="cyl" dims={[0.24, 0.24, 0.02, 14]} color={WHITE} position={[0, 0.41, 0]} outline={false} />
  </group>
);
const Roller: React.FC<{x: number; z: number; hand: V3}> = ({x, z, hand}) => {
  const a: V3 = [x, ROOF + 0.12, z];
  return (
    <>
      <group position={a} rotation={[Math.PI / 2, 0, 0]}><Solid kind="cyl" dims={[0.13, 0.13, 0.75, 12]} color="#f4f2ec" /></group>
      <Arrow a={a} b={hand} color="#d7a340" r={0.025} />
    </>
  );
};

// ------------------------------------------------------------------ interiors for the cross-section
const Fan: React.FC<{t: number}> = ({t}) => (
  <group position={[0, H2 - 0.55, 0.3]} rotation={[0, t * 0.5, 0]}>
    <Solid kind="cyl" dims={[0.025, 0.025, 0.4, 6]} color="#3a3f45" position={[0, 0.25, 0]} outline={false} />
    <Solid kind="cyl" dims={[0.14, 0.14, 0.12, 10]} color="#e8eef2" />
    {[0, 1, 2].map((i) => (
      <group key={i} rotation={[0, (i * 2 * Math.PI) / 3, 0]}><Solid kind="box" dims={[1.1, 0.03, 0.2]} color="#e8eef2" position={[0.62, 0, 0]} /></group>
    ))}
  </group>
);
const Room: React.FC<{wall: string; bed: string; t: number; night: number}> = ({wall, bed, t, night}) => (
  <group>
    {/* inner walls + window with the night sky */}
    <Solid kind="box" dims={[HW - 0.5, FLOOR - 0.3, 0.05]} color={wall} position={[0, FLOOR + (FLOOR - 0.3) / 2, -HD / 2 + 0.28]} outline={false} />
    <group position={[1.6, FLOOR + 1.7, -HD / 2 + 0.32]}>
      <Solid kind="box" dims={[1.3, 1.3, 0.06]} color="#5b3a26" cast={false} />
      <Solid kind="box" dims={[1.05, 1.05, 0.08]} color={night > 0.5 ? '#1d2a55' : '#9fd3f2'} basic outline={false} cast={false} />
    </group>
    {/* floor tiles */}
    <Solid kind="box" dims={[HW - 0.5, 0.04, HD - 0.5]} color="#c98f6a" position={[0, FLOOR + 0.02, 0]} outline={false} />
    {/* bed */}
    <group position={[-1.0, FLOOR, -1.6]}>
      <Solid kind="box" dims={[2.6, 0.45, 1.6]} color="#7a4b33" position={[0, 0.225, 0]} />
      <Solid kind="box" dims={[2.5, 0.18, 1.5]} color={bed} position={[0, 0.54, 0]} />
      <Solid kind="box" dims={[0.45, 0.16, 0.9]} color="#f6f4ee" position={[-1.0, 0.7, 0]} />
    </group>
    <Fan t={t} />
  </group>
);

// ------------------------------------------------------------------ light FX
const SunRays: React.FC<{mode: 'both' | 'absorb' | 'reflect'; p: number}> = ({mode, p}) => {
  const xsA = [-1.8, 0.4, 2.4], xsD = [DEV_X - 2.2, DEV_X, DEV_X + 2.1];
  const ray = (x: number, i: number, kind: 'in' | 'absorb' | 'reflect') => {
    const top: V3 = [x - 4.5, ROOF + 10, 1.2 - i * 0.8];
    const hit: V3 = [x, ROOF + 0.1, 1.2 - i * 0.8];
    const k1 = Math.min(1, p * 2);
    const head: V3 = [top[0] + (hit[0] - top[0]) * k1, top[1] + (hit[1] - top[1]) * k1, top[2] + (hit[2] - top[2]) * k1];
    const arrows = [<Arrow key="a" a={top} b={head} color="#ffcf3f" r={0.11} basic />];
    if (kind === 'reflect' && p > 0.5) {
      const k2 = Math.min(1, (p - 0.5) * 2);
      const up: V3 = [hit[0] + 4.5 * k2, hit[1] + 10 * k2, hit[2]];
      arrows.push(<Arrow key="r" a={hit} b={up} color="#fff3b0" r={0.11} basic />);
    }
    return <group key={kind + x}>{arrows}</group>;
  };
  return (
    <>
      {(mode === 'both' || mode === 'reflect') && xsA.map((x, i) => ray(x, i, mode === 'reflect' ? 'reflect' : 'in'))}
      {(mode === 'both' || mode === 'absorb') && xsD.map((x, i) => ray(x, i, 'in'))}
    </>
  );
};

const HeatArrows: React.FC<{x: number; t: number; k: number; strong: boolean}> = ({x, t, k, strong}) => {
  if (k <= 0) return null;
  const n = strong ? 5 : 1;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const q = ((t / 40 + i / n) % 1);
        const y0 = H2 - 0.1 - q * 1.6;
        const xx = x - 2.4 + (strong ? i * 1.2 : 2.4);
        const op = Math.sin(Math.PI * q) * k;
        if (op < 0.15) return null;
        return <Arrow key={i} a={[xx, y0, 0.5]} b={[xx, y0 - 0.9, 0.5]} color={strong ? '#ff6a2a' : '#ffb27a'} r={strong ? 0.09 : 0.06} basic />;
      })}
    </>
  );
};

const Ice: React.FC<{x: number; m: number}> = ({x, m}) => {
  const s = Math.max(0.05, 1 - m);
  const e = 0.42;
  return (
    <group position={[x, ROOF, ICE_Z]}>
      <Solid kind="cyl" dims={[0.2 + 0.3 * m, 0.2 + 0.3 * m, 0.012, 20]} color="#7fb8e0" position={[0, 0.006, 0]} outline={false} cast={false} />
      {s > 0.06 && <Solid kind="box" dims={[e * (0.6 + 0.4 * s), e * s, e * (0.6 + 0.4 * s)]} color="#bfe6ff" position={[0, (e * s) / 2 + 0.012, 0]} out={0.012} />}
    </group>
  );
};

// ------------------------------------------------------------------ the street
const ROW: (HouseSpec & {id: number})[] = [
  {id: -3, x: -3 * STEP, wall: '#d9b38c', trim: '#c9a27a', floors: 3},
  {id: -2, x: -2 * STEP, wall: '#b9cfd0', trim: '#a7c0c2'},
  {id: -1, x: -1 * STEP, wall: '#e9a777', trim: '#d98c5f'},
  {id: 2, x: 2 * STEP, wall: '#c7b6d9', trim: '#b3a1c7', floors: 3},
  {id: 3, x: 3 * STEP, wall: '#e3c26b', trim: '#cfae55'},
  {id: 4, x: 4 * STEP, wall: '#a9cf9e', trim: '#94bd88'},
];
const OPP: HouseSpec[] = [-3, -2, -1, 0, 1, 2, 3, 4].map((i) => ({x: i * STEP + 2, z: 26, wall: ['#e7cfa8', '#c9d8e0', '#e8b496', '#d9c9e6', '#f0d98a', '#b8d9b0', '#e7cfa8', '#c9d8e0'][(i + 3) % 8], trim: '#bfae98', face: -1, floors: 2 + ((i + 5) % 3 === 0 ? 1 : 0)}));
const BACK: HouseSpec[] = [-3, -2, -1, 0, 1, 2, 3, 4].map((i) => ({x: i * STEP - 2, z: -14, wall: ['#d8c3a5', '#c3d1d6', '#e0b39a'][(i + 3) % 3], trim: '#b9a88f', floors: 2 + ((i + 4) % 2), detail: false}));

// which other roofs turn white in N21, in order
const FLIP_ORDER: Record<string, number> = {'-1': 0.05, '2': 0.18, 'o1': 0.3, '-2': 0.42, 'o-1': 0.52, '3': 0.62, 'b0': 0.7, 'o3': 0.78, 'b2': 0.86, '-3': 0.93};
const roofFor = (key: string, others: number) => {
  const th = FLIP_ORDER[key];
  if (th === undefined) return CONCRETE;
  return others >= th ? WHITE : CONCRETE;
};

export const Street: React.FC<{w: World}> = ({w}) => {
  const sky = w.night > 0.5;
  return (
    <>
      {/* sun / moon and clouds (unlit, far) */}
      {w.sun !== 'none' && (
        <group position={w.sun === 'high' ? SUN_HIGH : SUN_LOW}>
          <Solid kind="sphere" dims={[9, 18, 14]} color={sky ? '#f4f0d0' : w.sun === 'high' ? '#fff6c8' : '#ffd08a'} basic outline={false} cast={false} />
          <Solid kind="sphere" dims={[17, 18, 14]} color={sky ? '#c9d6ff' : '#fff1b0'} basic outline={false} cast={false} opacity={0.35} />
        </group>
      )}
      {!sky && [[-30, 48, -120, 1.2], [25, 55, -130, 1], [60, 40, -120, 0.8]].map(([x, y, z, s], i) => (
        <Solid key={i} kind="sphere" dims={[8, 12, 8]} color="#ffffff" basic outline={false} cast={false} position={[x, y, z]} scale={[2.2 * s, 0.5 * s, 1]} opacity={0.85} />
      ))}
      {/* ground, street, footpaths */}
      <Solid kind="box" dims={[260, 0.2, 260]} color="#b5835a" position={[0, -0.1, 0]} outline={false} />
      <Solid kind="box" dims={[260, 0.05, 12]} color="#55585e" position={[0, 0.01, 13]} outline={false} />
      {Array.from({length: 18}).map((_, i) => <Solid key={'m' + i} kind="box" dims={[2.2, 0.06, 0.18]} color="#e8e2c8" position={[-60 + i * 7, 0.02, 13]} outline={false} cast={false} />)}
      <Solid kind="box" dims={[260, 0.25, 2.2]} color="#b7aea0" position={[0, 0.12, 5.9]} />
      <Solid kind="box" dims={[260, 0.25, 2.2]} color="#b7aea0" position={[0, 0.12, 20.3]} />
      {/* electric poles with wires */}
      {[-10.5, 18.5, 33].map((x, i) => (
        <group key={'pole' + i} position={[x, 0, 6.6]}>
          <Solid kind="cyl" dims={[0.12, 0.16, 9, 8]} color="#8d8679" position={[0, 4.5, 0]} />
          <Solid kind="box" dims={[1.4, 0.1, 0.1]} color="#5b5f66" position={[0, 8.6, 0]} />
        </group>
      ))}
      {/* neem tree in front of Aaji's house */}
      <group position={[-5.4, 0, 7.4]}>
        <Solid kind="cyl" dims={[0.22, 0.32, 4.6, 8]} color="#6b4a32" position={[0, 2.3, 0]} />
        {[[0, 5.0, 0, 1.8], [-1.2, 4.4, 0.4, 1.3], [1.1, 4.6, -0.3, 1.4], [0.3, 5.9, 0.2, 1.2]].map(([x, y, z, r], i) => (
          <Solid key={i} kind="sphere" dims={[r, 9, 7]} color={i % 2 ? '#4f8a4a' : '#5d9a52'} position={[x, y, z]} />
        ))}
      </group>

      {/* Aaji's house */}
      <House pid="aajiParapetFront" x={AAJI_X} wall="#ecc48d" trim="#d9a86f" w={w} cutMe
        roofEl={<PaintedRoof p={w.paint} h={H2} />}
        interior={<Room wall="#f2dcb3" bed="#5d9a52" t={w.t} night={w.night} />} />
      <Clothesline t={w.t} />
      <Tulsi p={[-2.4, ROOF, 3.3]} />
      {w.paintTub && <PaintTub p={[0.5, ROOF, 3.0]} />}
      {w.roller && <Roller {...w.roller} />}

      {/* Dev's house: same house, new dark roof */}
      <group position={[DEV_X, 0, 0]}>
        <House pid="devParapetFront" x={0} wall="#9fc9c4" trim="#86b3ad" roof={w.devWhite > 0.5 ? WHITE : DARK_ROOF} w={w} cutMe
          interior={<Room wall="#cfe3df" bed="#c4553b" t={w.t * 1.6} night={w.night} />} />
        {w.heat > 0 && <Solid kind="box" dims={[HW - 0.42, 0.02, HD - 0.42]} color="#ff5a1f" basic outline={false} cast={false} position={[0, ROOF + 0.02, 0]} opacity={0.55 * w.heat} />}
      </group>

      {/* the rest of the street */}
      {ROW.map(({id, ...h}) => <House key={id} {...h} w={w} roof={roofFor(String(id), w.others)} />)}
      {OPP.map((h, i) => <House key={'o' + i} {...h} w={w} roof={roofFor('o' + (i - 3), w.others)} />)}
      {BACK.map((h, i) => <House key={'b' + i} {...h} w={w} roof={roofFor('b' + (i - 3), w.others)} />)}
      {/* far city blocks in the fog */}
      {Array.from({length: 10}).map((_, i) => (
        <Solid key={'far' + i} kind="box" dims={[10, 8 + (i % 4) * 5, 10]} color="#c7b9a6" position={[-60 + i * 14, (8 + (i % 4) * 5) / 2, -40 - (i % 3) * 8]} outline={false} />
      ))}

      {/* FX */}
      {w.rays && <SunRays {...w.rays} />}
      {w.cut > 0.5 && (
        <>
          <HeatArrows x={DEV_X} t={w.t} k={w.heatDown} strong />
          <HeatArrows x={AAJI_X} t={w.t + 20} k={w.heatDown} strong={false} />
          <pointLight color="#ff8a4a" intensity={6 * w.heatDown} distance={10} decay={1.5} position={[DEV_X, H2 - 0.8, 2.5]} />
          <pointLight color="#a9ccff" intensity={5} distance={10} decay={1.5} position={[AAJI_X, H2 - 0.8, 2.5]} />
        </>
      )}
      {w.ice !== null && (
        <>
          <Ice x={ICE_A} m={w.ice * 0.22} />
          <Ice x={ICE_D} m={w.ice} />
        </>
      )}
    </>
  );
};

// handy anchors for 2D overlays and characters
export const anchors = {
  aajiRoof: [AAJI_X, ROOF, 0] as V3,
  devRoof: [DEV_X, ROOF, 0] as V3,
  aajiRoom: [AAJI_X, FLOOR, 0.5] as V3,
  devRoom: [DEV_X, FLOOR, 0.5] as V3,
};
export const roofWhite = (k: number) => lerpC(CONCRETE, WHITE, k);
