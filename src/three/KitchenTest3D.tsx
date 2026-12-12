import React, {createContext, useContext, useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {AAJI} from '../cast';
import {INK} from '../kit/Person';
import {RigFigure} from '../kinetic/RigActor';

// 3D look test (Dec 12): a low-poly kitchen built in code (three.js via @remotion/three), toon-shaded with ink
// outlines so it sits with the 2D rig. Aaji stays our SVG rig, standing between two 3D layers that share one
// camera: BACK (walls, floor, shelves) and FRONT (the island and its props). Each layer renders the other
// layer's meshes as invisible shadow casters, so light and shadows stay continuous across the split.
// Units are metres. Light goes from sunset to night over the shot; the lamp switches on halfway.

export const KT3D_DURATION = 180;
const W = 1080, H = 1920;
const ease = Easing.inOut(Easing.cubic);

// ---------- camera (shared by both canvases and the 2D projection) ----------
type Cam = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};
const camAt = (f: number): Cam => {
  const k = ease(Math.min(1, Math.max(0, f / (KT3D_DURATION - 1))));
  const L = (a: number, b: number) => a + (b - a) * k;
  return {
    pos: new THREE.Vector3(L(1.5, 0.35), L(1.95, 1.62), L(4.4, 3.3)),
    target: new THREE.Vector3(L(-0.9, -0.15), L(1.35, 1.2), L(-1.3, -1.0)),
    fov: L(54, 48),
  };
};
const makeCam = (c: Cam) => {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 100);
  cam.position.copy(c.pos);
  cam.lookAt(c.target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return cam;
};
// world point → screen px
const project = (p: [number, number, number], f: number) => {
  const v = new THREE.Vector3(...p).project(makeCam(camAt(f)));
  return {x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H};
};

const CamRig: React.FC<{f: number}> = ({f}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const c = camAt(f);
  camera.position.copy(c.pos);
  camera.fov = c.fov;
  camera.near = 0.1;
  camera.far = 100;
  camera.lookAt(c.target);
  camera.updateProjectionMatrix();
  return null;
};

// ---------- light over time ----------
const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const lightAt = (f: number) => {
  const dusk = ease(Math.min(1, Math.max(0, (f - 15) / 115)));
  const lamp = f < 92 ? 0 : f < 96 ? 0.6 : f < 99 ? 0.15 : Math.min(1, (f - 99) / 6);
  return {
    dusk,
    lamp,
    sunColor: lerpC('#ffb25e', '#8fb0ff', dusk),
    sunI: interpolate(dusk, [0, 1], [3.6, 1.1]),
    sky: lerpC('#fff0dc', '#4a63b8', dusk),
    ground: lerpC('#c08a62', '#2a2840', dusk),
    hemiI: interpolate(dusk, [0, 1], [1.9, 0.9]),
    outside: lerpC('#ffb877', '#22326b', dusk),
    fog: lerpC('#e9b98a', '#20243f', dusk),
  };
};

// ---------- materials ----------
const toonRamp = (() => {
  const d = new Uint8Array([140, 205, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

type Layer = 'back' | 'front';
const LayerCtx = createContext<Layer>('back');
const Own = createContext<Layer>('back'); // which layer the current subtree belongs to

const OUT = 0.011; // outline thickness, metres

// one solid with an inverted-hull ink outline; a ghost (shadow caster only) when it belongs to the other layer
const Solid: React.FC<{
  kind: 'box' | 'cyl' | 'sphere';
  dims: number[]; // box [w,h,d] · cyl [rTop, rBottom, h, seg] · sphere [r, wseg, hseg]
  color: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  outline?: boolean;
  receive?: boolean;
  cast?: boolean;
  emissive?: string;
  opacity?: number;
}> = ({kind, dims, color, position, rotation, scale, outline = true, receive = true, cast = true, emissive, opacity}) => {
  const layer = useContext(LayerCtx);
  const own = useContext(Own);
  const ghost = layer !== own;
  const geo = useMemo(() => {
    if (kind === 'box') return new THREE.BoxGeometry(dims[0], dims[1], dims[2]);
    if (kind === 'cyl') return new THREE.CylinderGeometry(dims[0], dims[1], dims[2], dims[3] ?? 12);
    return new THREE.SphereGeometry(dims[0], dims[1] ?? 10, dims[2] ?? 8);
  }, [kind, dims.join(',')]);
  const hull: [number, number, number] =
    kind === 'box' ? [(dims[0] + 2 * OUT) / dims[0], (dims[1] + 2 * OUT) / dims[1], (dims[2] + 2 * OUT) / dims[2]]
      : kind === 'cyl' ? [(Math.max(dims[0], dims[1]) + OUT) / Math.max(dims[0], dims[1]), (dims[2] + 2 * OUT) / dims[2], (Math.max(dims[0], dims[1]) + OUT) / Math.max(dims[0], dims[1])]
        : [(dims[0] + OUT) / dims[0], (dims[0] + OUT) / dims[0], (dims[0] + OUT) / dims[0]];
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {ghost ? (
        <mesh geometry={geo} castShadow={cast}>
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      ) : (
        <>
          <mesh geometry={geo} castShadow={cast} receiveShadow={receive}>
            {emissive ? <meshBasicMaterial color={emissive} transparent={opacity !== undefined} opacity={opacity ?? 1} />
              : <meshToonMaterial color={color} gradientMap={toonRamp} transparent={opacity !== undefined} opacity={opacity ?? 1} />}
          </mesh>
          {outline && (
            <mesh geometry={geo} scale={hull}>
              <meshBasicMaterial color={INK} side={THREE.BackSide} />
            </mesh>
          )}
        </>
      )}
    </group>
  );
};

const Part: React.FC<{of: Layer; children: React.ReactNode}> = ({of, children}) => <Own.Provider value={of}>{children}</Own.Provider>;

// ---------- the room ----------
const BACK_Z = -2.3;
const ISLAND = {x: -0.1, z: -0.45, w: 3.2, h: 0.86, d: 0.8};

const Room: React.FC<{f: number}> = ({f}) => {
  const Lt = lightAt(f);
  // left wall at x = -2.6 with a window opening (y 1.15–2.35, z -1.9 to -0.5)
  const WX = -2.6;
  return (
    <>
      <Part of="back">
        {/* floor: red-oxide tiles */}
        <Solid kind="box" dims={[7, 0.1, 9]} color="#a4553a" position={[0, -0.05, 1.5]} outline={false} />
        {Array.from({length: 7}).map((_, i) => (
          <Solid key={'g' + i} kind="box" dims={[0.012, 0.003, 9]} color="#7b3d2a" position={[-3 + i, 0.002, 1.5]} outline={false} cast={false} />
        ))}
        {/* back wall */}
        <Solid kind="box" dims={[7, 3.4, 0.12]} color="#ecc48d" position={[0, 1.7, BACK_Z - 0.06]} outline={false} />
        {/* tile band behind the island */}
        {Array.from({length: 18}).map((_, i) => (
          <Solid key={'t' + i} kind="box" dims={[0.3, 0.42, 0.02]} color={i % 2 ? '#d98c5f' : '#e9a777'} position={[-2.55 + i * 0.3, 1.15, BACK_Z + 0.01]} outline cast={false} />
        ))}
        {/* back counter + shelves */}
        <Solid kind="box" dims={[4.6, 0.9, 0.55]} color="#a35f3d" position={[0.2, 0.45, BACK_Z + 0.28]} />
        <Solid kind="box" dims={[4.7, 0.06, 0.6]} color="#7a4b33" position={[0.2, 0.93, BACK_Z + 0.3]} />
        {[1.75, 2.3].map((y, r) => (
          <group key={'s' + r}>
            <Solid kind="box" dims={[2.3, 0.05, 0.26]} color="#8a5a3c" position={[0.9, y, BACK_Z + 0.13]} />
            {Array.from({length: 7}).map((_, i) => (
              <group key={i} position={[0.0 + i * 0.3, y + 0.025, BACK_Z + 0.13]}>
                <Solid kind="cyl" dims={[0.085, 0.09, 0.26, 10]} color="#f2a23a" position={[0, 0.13, 0]} />
                <Solid kind="cyl" dims={[0.07, 0.07, 0.04, 10]} color="#9aa6ae" position={[0, 0.28, 0]} />
              </group>
            ))}
          </group>
        ))}
        {/* brass pots on a rail */}
        <Solid kind="box" dims={[1.1, 0.03, 0.03]} color="#5b3a26" position={[-1.45, 1.95, BACK_Z + 0.12]} />
        {[0, 1, 2].map((i) => (
          <group key={'p' + i} position={[-1.85 + i * 0.4, 1.66, BACK_Z + 0.16]}>
            <Solid kind="cyl" dims={[0.006, 0.006, 0.26, 4]} color={INK} position={[0, 0.16, 0]} outline={false} />
            <Solid kind="cyl" dims={[0.15, 0.1, 0.16, 12]} color="#d7a340" />
          </group>
        ))}
        {/* wall clock (ticks only, no numbers) */}
        <group position={[-0.95, 2.45, BACK_Z + 0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <Solid kind="cyl" dims={[0.21, 0.21, 0.04, 24]} color="#fbf6ea" />
        </group>
        <Solid kind="box" dims={[0.014, 0.13, 0.01]} color={INK} position={[-0.95, 2.5, BACK_Z + 0.05]} outline={false} />
        <Solid kind="box" dims={[0.09, 0.014, 0.01]} color={INK} position={[-0.91, 2.45, BACK_Z + 0.05]} outline={false} />
        {/* left wall with the window opening */}
        <Solid kind="box" dims={[0.14, 3.4, 4.4]} color="#e3b277" position={[WX, 1.7, BACK_Z + 2.2 + 1.8]} outline={false} />
        <Solid kind="box" dims={[0.14, 1.15, 1.4]} color="#e3b277" position={[WX, 0.575, -1.2]} outline={false} />
        <Solid kind="box" dims={[0.14, 1.05, 1.4]} color="#e3b277" position={[WX, 2.875, -1.2]} outline={false} />
        <Solid kind="box" dims={[0.14, 3.4, 0.5]} color="#e3b277" position={[WX, 1.7, -2.15]} outline={false} />
        {/* window frame + bar */}
        <Solid kind="box" dims={[0.16, 0.05, 1.42]} color="#5b3a26" position={[WX, 1.15, -1.2]} />
        <Solid kind="box" dims={[0.16, 0.05, 1.42]} color="#5b3a26" position={[WX, 2.35, -1.2]} />
        <Solid kind="box" dims={[0.16, 1.2, 0.05]} color="#5b3a26" position={[WX, 1.75, -1.2]} />
        {/* outside: sky plane + banana leaves */}
        <Solid kind="box" dims={[0.02, 6, 8]} color={Lt.outside} emissive={Lt.outside} position={[WX - 2.2, 2, -1]} outline={false} cast={false} receive={false} />
        <group position={[WX - 0.8, 1.4, -1.5]} rotation={[0, 0, 0.5 + 0.05 * Math.sin(f / 20)]}>
          <Solid kind="box" dims={[0.04, 1.4, 0.38]} color="#4f8a4a" />
        </group>
        <group position={[WX - 1.0, 1.9, -0.8]} rotation={[0.3, 0, -0.6 + 0.04 * Math.sin(f / 17)]}>
          <Solid kind="box" dims={[0.04, 1.2, 0.3]} color="#5d9a52" />
        </group>
        {/* ceiling (catches the lamp) */}
        <Solid kind="box" dims={[7, 0.1, 9]} color="#d9ab78" position={[0, 3.35, 1.5]} outline={false} />
      </Part>

      <Part of="front">
        {/* island */}
        <Solid kind="box" dims={[ISLAND.w, ISLAND.h - 0.07, ISLAND.d]} color="#a35f3d" position={[ISLAND.x, (ISLAND.h - 0.07) / 2, ISLAND.z]} />
        <Solid kind="box" dims={[ISLAND.w + 0.12, 0.07, ISLAND.d + 0.12]} color="#7a4b33" position={[ISLAND.x, ISLAND.h - 0.035, ISLAND.z]} />
        {Array.from({length: 4}).map((_, i) => (
          <group key={'d' + i} position={[ISLAND.x - 1.2 + i * 0.8, 0.45, ISLAND.z + ISLAND.d / 2 + 0.012]}>
            <Solid kind="box" dims={[0.68, 0.66, 0.02]} color="#b06a45" />
            <Solid kind="box" dims={[0.16, 0.03, 0.03]} color="#d7a340" position={[0, 0.24, 0.02]} />
          </group>
        ))}
        {/* rice pot (left): steel, lid leaning, white mound */}
        <group position={[-0.95, ISLAND.h, ISLAND.z - 0.05]}>
          <Solid kind="cyl" dims={[0.24, 0.22, 0.3, 18]} color="#c9d1d8" position={[0, 0.15, 0]} />
          <Solid kind="sphere" dims={[0.225, 16, 10]} color="#f7f3e8" position={[0, 0.3, 0]} scale={[1, 0.45, 1]} />
          <Solid kind="box" dims={[0.62, 0.03, 0.03]} color="#9aa6ae" position={[0, 0.24, 0]} />
        </group>
        {/* shallow tray (centre) with rice spread thin */}
        <group position={[-0.1, ISLAND.h, ISLAND.z + 0.05]}>
          <Solid kind="box" dims={[0.62, 0.05, 0.42]} color="#c9d1d8" position={[0, 0.025, 0]} />
          <Solid kind="box" dims={[0.56, 0.02, 0.36]} color="#f7f3e8" position={[0, 0.05, 0]} outline={false} />
        </group>
        {/* plant + gas stove (right) */}
        <group position={[0.95, ISLAND.h, ISLAND.z - 0.1]}>
          <Solid kind="box" dims={[0.6, 0.08, 0.42]} color="#3a3f45" position={[0, 0.04, 0]} />
          <Solid kind="cyl" dims={[0.08, 0.08, 0.02, 12]} color="#1c1f1c" position={[-0.14, 0.09, 0]} />
          <Solid kind="cyl" dims={[0.08, 0.08, 0.02, 12]} color="#1c1f1c" position={[0.14, 0.09, 0]} />
        </group>
        <group position={[1.4, ISLAND.h, ISLAND.z + 0.12]}>
          <Solid kind="cyl" dims={[0.1, 0.08, 0.16, 10]} color="#c4553b" position={[0, 0.08, 0]} />
          <Solid kind="sphere" dims={[0.13, 8, 6]} color="#4f8a4a" position={[0, 0.25, 0]} scale={[1, 1.2, 1]} />
        </group>
        {/* pendant lamp */}
        <Solid kind="cyl" dims={[0.006, 0.006, 1.15, 4]} color={INK} position={[-0.3, 2.78, ISLAND.z]} outline={false} />
        <Solid kind="cyl" dims={[0.07, 0.24, 0.2, 14]} color="#3f8f86" position={[-0.3, 2.12, ISLAND.z]} cast={false} />
        <Solid kind="sphere" dims={[0.06, 10, 8]} color="#fff4c2" emissive={Lt.lamp > 0.5 ? '#fff4c2' : '#9a9a8a'} position={[-0.3, 2.02, ISLAND.z]} outline={false} cast={false} />
      </Part>
    </>
  );
};

// steam from the pot and dust in the window beam (front layer, no outlines)
const Particles: React.FC<{f: number}> = ({f}) => {
  const layer = useContext(LayerCtx);
  if (layer !== 'front') return null;
  const steam = Array.from({length: 9}).map((_, i) => {
    const t = ((f + i * 13) % 110) / 110;
    return (
      <mesh key={'st' + i} position={[-0.95 + 0.06 * Math.sin(f / 12 + i * 2), ISLAND.h + 0.36 + t * 0.9, ISLAND.z - 0.05 + 0.04 * Math.cos(f / 15 + i)]} scale={0.05 + t * 0.09}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.42 * Math.sin(Math.PI * t)} depthWrite={false} />
      </mesh>
    );
  });
  const beam = lightAt(f).dusk < 0.75;
  const dust = beam ? Array.from({length: 26}).map((_, i) => {
    const r = (n: number) => Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
    const y = 0.9 + ((r(1) * 1.6 + f * 0.0016 * (0.5 + r(2))) % 1.6);
    return (
      <mesh key={'du' + i} position={[-2.3 + r(3) * 1.6, y, -1.7 + r(4) * 1.6]} scale={0.008 + r(5) * 0.008}>
        <sphereGeometry args={[1, 6, 4]} />
        <meshBasicMaterial color="#fff1c9" transparent opacity={0.8 * (1 - lightAt(f).dusk / 0.75)} depthWrite={false} />
      </mesh>
    );
  }) : null;
  return <>{steam}{dust}</>;
};

const Scene: React.FC<{f: number; layer: Layer}> = ({f, layer}) => {
  const Lt = lightAt(f);
  const scene = useThree((s) => s.scene);
  scene.fog = new THREE.Fog(Lt.fog, 7, 16);
  return (
    <LayerCtx.Provider value={layer}>
      <CamRig f={f} />
      <hemisphereLight args={[Lt.sky, Lt.ground, Lt.hemiI]} />
      {/* sun / moon through the window */}
      <directionalLight
        color={Lt.sunColor}
        intensity={Lt.sunI}
        position={[-7, 4.6, -0.6]}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-bias={-0.0008}
      />
      {/* pendant lamp */}
      <pointLight color="#ffc879" intensity={Lt.lamp * 3.2} distance={3.6} decay={2} position={[-0.3, 1.95, ISLAND.z]} />
      <Room f={f} />
      <Particles f={f} />
    </LayerCtx.Provider>
  );
};

const Layer3D: React.FC<{f: number; layer: Layer}> = ({f, layer}) => (
  <ThreeCanvas
    width={W}
    height={H}
    shadows
    style={{position: 'absolute', inset: 0}}
    gl={{antialias: false, alpha: layer === 'front'}}
    camera={{fov: 50, near: 0.1, far: 100, position: [0, 2, 5]}}
  >
    {layer === 'back' ? <color attach="background" args={[lightAt(f).fog]} /> : null}
    <Scene f={f} layer={layer} />
  </ThreeCanvas>
);

// in-world number: a timer ring pinned above the tray, filling over two hours
const TimerRing: React.FC<{f: number}> = ({f}) => {
  if (f < 70) return null;
  const p = project([-0.32, ISLAND.h + 0.62, ISLAND.z + 0.05], f);
  const base = project([-0.1, ISLAND.h + 0.08, ISLAND.z + 0.05], f);
  const pop = Math.min(1, (f - 70) / 8);
  const fill = Math.min(1, Math.max(0, (f - 80) / 80));
  const R = 104;
  const C = 2 * Math.PI * R;
  return (
    <g opacity={pop}>
      <line x1={p.x} y1={p.y + R + 8} x2={base.x} y2={base.y - 6} stroke="#ffffff" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
      <circle cx={base.x} cy={base.y - 6} r={9} fill="#ffffff" stroke={INK} strokeWidth={4} />
      <g transform={`translate(${p.x} ${p.y}) scale(${0.6 + 0.4 * pop})`}>
        <circle r={R + 18} fill="rgba(16,18,42,0.92)" stroke={INK} strokeWidth={6} />
        <circle r={R} fill="none" stroke="#33395e" strokeWidth={16} />
        <circle r={R} fill="none" stroke="#ffd166" strokeWidth={16} strokeLinecap="round" strokeDasharray={`${C * fill} ${C}`} transform="rotate(-90)" />
        <text y={4} textAnchor="middle" fontFamily="InterBlack" fontSize={66} fill="#ffffff">2 h</text>
        <text y={44} textAnchor="middle" fontFamily="InterSB" fontSize={18} fill="#c9d3e8" letterSpacing={1}>TO THE FRIDGE</text>
      </g>
    </g>
  );
};

export const KitchenTest3D: React.FC = () => {
  const f = useCurrentFrame();
  // Aaji stands between the island and the back counter; feet hidden by the island
  const feet = project([0.3, 0, -1.3], f);
  const head = project([0.3, 2.05, -1.3], f);
  const s = (feet.y - head.y) / 720;
  return (
    <AbsoluteFill style={{background: '#20243f'}}>
      <Layer3D f={f} layer="back" />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <RigFigure look={AAJI} id="k3a" x={feet.x} y={feet.y} s={s} keys={[{at: 0, pose: 'rest', e: 'neutral'}, {at: 60, pose: 'think', e: 'sideEye'}, {at: 120, pose: 'point', e: 'happy'}]} gestures={[{at: 128, dur: 20, kind: 'nod'}]} seed={2} lookAt={[-1, 0.6]} />
      </svg>
      <Layer3D f={f} layer="front" />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <TimerRing f={f} />
      </svg>
    </AbsoluteFill>
  );
};
