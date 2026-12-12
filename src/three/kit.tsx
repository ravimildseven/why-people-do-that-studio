import React, {createContext, useContext, useMemo} from 'react';
import {Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {INK} from '../kit/Person';

// Shared 3D helpers (from the Dec 12 kitchen test). The 2D rig stands between two 3D layers that share one camera:
// BACK draws everything except meshes tagged "front"; FRONT draws only those. Each layer still draws the other
// layer's meshes as invisible shadow casters, so shadows stay continuous across the split.
// Render with --gl=swangle --concurrency=1 --timeout=180000 (software WebGL).

export const W = 1080, H = 1920;
export const ease = Easing.inOut(Easing.cubic);
export type V3 = [number, number, number];

// ---------- camera ----------
// shiftY: slide the picture up (+) or down (−) by a fraction of the frame height (for split screens)
export type Cam = {pos: V3; target: V3; fov: number; shiftY?: number};
export const cam = (pos: V3, target: V3, fov = 50, shiftY?: number): Cam => ({pos, target, fov, shiftY});
export const lerpCam = (a: Cam, b: Cam, k: number): Cam => {
  const L = (x: number, y: number) => x + (y - x) * k;
  return {pos: [L(a.pos[0], b.pos[0]), L(a.pos[1], b.pos[1]), L(a.pos[2], b.pos[2])], target: [L(a.target[0], b.target[0]), L(a.target[1], b.target[1]), L(a.target[2], b.target[2])], fov: L(a.fov, b.fov), shiftY: a.shiftY};
};
const makeCam = (c: Cam) => {
  const k = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 400);
  k.position.set(...c.pos);
  k.lookAt(new THREE.Vector3(...c.target));
  if (c.shiftY) k.setViewOffset(W, H, 0, c.shiftY * H, W, H);
  k.updateMatrixWorld();
  k.updateProjectionMatrix();
  return k;
};
// world point → screen px (and whether it is in front of the camera)
export const project = (p: V3, c: Cam) => {
  const v = new THREE.Vector3(...p).project(makeCam(c));
  return {x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, ok: v.z < 1};
};
// pixel height of a world-space vertical segment standing at p (for scaling 2D figures)
export const pxHeight = (p: V3, h: number, c: Cam) => project(p, c).y - project([p[0], p[1] + h, p[2]], c).y;

const CamRig: React.FC<{c: Cam}> = ({c}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...c.pos);
  camera.fov = c.fov;
  camera.near = 0.1;
  camera.far = 400;
  camera.lookAt(new THREE.Vector3(...c.target));
  if (c.shiftY) camera.setViewOffset(W, H, 0, c.shiftY * H, W, H);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  return null;
};

export const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, k))).getHexString();

// ---------- materials ----------
export const toonRamp = (() => {
  const d = new Uint8Array([140, 205, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// ---------- layers ----------
export type Layer = 'back' | 'front';
export const LayerCtx = createContext<Layer>('back');
const Own = createContext<Layer>('back');
const FrontTags = createContext<string[]>([]);
// wrap any part of the world: it goes to the FRONT layer when the shot lists its tag
export const Tag: React.FC<{id: string; children: React.ReactNode}> = ({id, children}) => {
  const tags = useContext(FrontTags);
  return <Own.Provider value={tags.includes(id) ? 'front' : 'back'}>{children}</Own.Provider>;
};
export const useLayer = () => ({layer: useContext(LayerCtx), own: useContext(Own)});

// outline thickness in metres, set per shot from the camera distance so lines stay ~5 px on screen
const OutCtx = createContext(0.03);

type SolidProps = {
  kind: 'box' | 'cyl' | 'sphere' | 'cone';
  dims: number[]; // box [w,h,d] · cyl/cone [rTop, rBottom, h, seg] · sphere [r, wseg, hseg]
  color: string;
  position?: V3;
  rotation?: V3;
  scale?: V3;
  outline?: boolean;
  out?: number;
  receive?: boolean;
  cast?: boolean;
  basic?: boolean; // unlit (sky, glow, emissive bits)
  opacity?: number;
};
// one solid with an inverted-hull ink outline; a ghost (shadow caster only) when it belongs to the other layer
export const Solid: React.FC<SolidProps> = ({kind, dims, color, position, rotation, scale, outline = true, out, receive = true, cast = true, basic, opacity}) => {
  const {layer, own} = useLayer();
  const OUT = useContext(OutCtx);
  const ghost = layer !== own;
  const key = kind + dims.join(',');
  const geo = useMemo(() => {
    if (kind === 'box') return new THREE.BoxGeometry(dims[0], dims[1], dims[2]);
    if (kind === 'cyl') return new THREE.CylinderGeometry(dims[0], dims[1], dims[2], dims[3] ?? 12);
    if (kind === 'cone') return new THREE.ConeGeometry(dims[0], dims[1], dims[2] ?? 12);
    return new THREE.SphereGeometry(dims[0], dims[1] ?? 10, dims[2] ?? 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (ghost && (!cast || (opacity !== undefined && opacity < 1))) return null;
  const t = out ?? OUT;
  const r = kind === 'box' ? 0 : Math.max(dims[0], kind === 'cone' ? dims[0] : dims[1]);
  const hull: V3 =
    kind === 'box' ? [(dims[0] + 2 * t) / dims[0], (dims[1] + 2 * t) / dims[1], (dims[2] + 2 * t) / dims[2]]
      : kind === 'cyl' ? [(r + t) / r, (dims[2] + 2 * t) / dims[2], (r + t) / r]
        : kind === 'cone' ? [(r + t) / r, (dims[1] + 2 * t) / dims[1], (r + t) / r]
          : [(dims[0] + t) / dims[0], (dims[0] + t) / dims[0], (dims[0] + t) / dims[0]];
  const transparent = opacity !== undefined && opacity < 1;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {ghost ? (
        <mesh geometry={geo} castShadow>
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      ) : (
        <>
          <mesh geometry={geo} castShadow={cast && !transparent} receiveShadow={receive && !basic}>
            {basic ? <meshBasicMaterial color={color} transparent={transparent} opacity={opacity ?? 1} depthWrite={!transparent} fog={false} />
              : <meshToonMaterial color={color} gradientMap={toonRamp} transparent={transparent} opacity={opacity ?? 1} depthWrite={!transparent} />}
          </mesh>
          {outline && !transparent && (
            <mesh geometry={geo} scale={hull}>
              <meshBasicMaterial color={INK} side={THREE.BackSide} />
            </mesh>
          )}
        </>
      )}
    </group>
  );
};

// ---------- lights ----------
export type Lights = {sky: string; ground: string; hemi: number; sun: string; sunI: number; sunPos: V3; fog: string; fogNear: number; fogFar: number; bg: string; shadowSize?: number};

const SceneRoot: React.FC<{c: Cam; L: Lights; layer: Layer; front: string[]; children: React.ReactNode}> = ({c, L, layer, front, children}) => {
  const scene = useThree((s) => s.scene);
  scene.fog = new THREE.Fog(L.fog, L.fogNear, L.fogFar);
  const S = L.shadowSize ?? 40;
  const dist = Math.hypot(c.pos[0] - c.target[0], c.pos[1] - c.target[1], c.pos[2] - c.target[2]);
  return (
    <OutCtx.Provider value={dist * 0.0026 * (c.fov / 50)}>
    <FrontTags.Provider value={front}>
      <LayerCtx.Provider value={layer}>
        <CamRig c={c} />
        <hemisphereLight args={[L.sky, L.ground, L.hemi]} />
        <directionalLight
          color={L.sun}
          intensity={L.sunI}
          position={[c.target[0] + L.sunPos[0], L.sunPos[1], c.target[2] + L.sunPos[2]]}
          target-position={[c.target[0], 0, c.target[2]]}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-S}
          shadow-camera-right={S}
          shadow-camera-top={S}
          shadow-camera-bottom={-S}
          shadow-camera-near={1}
          shadow-camera-far={200}
          shadow-bias={-0.0006}
          shadow-normalBias={0.02}
        />
        {children}
      </LayerCtx.Provider>
    </FrontTags.Provider>
    </OutCtx.Provider>
  );
};

// One 3D layer. The world children read LayerCtx to decide what to draw.
export const Layer3D: React.FC<{c: Cam; L: Lights; layer: Layer; front: string[]; children: React.ReactNode}> = ({c, L, layer, front, children}) => (
  <ThreeCanvas
    width={W}
    height={H}
    shadows
    style={{position: 'absolute', inset: 0}}
    gl={{antialias: false, alpha: layer === 'front'}}
    camera={{fov: 50, near: 0.1, far: 400, position: [0, 10, 30]}}
  >
    {layer === 'back' ? <color attach="background" args={[L.bg]} /> : null}
    <SceneRoot c={c} L={L} layer={layer} front={front}>{children}</SceneRoot>
  </ThreeCanvas>
);

// an arrow from a to b (shaft + head), for sunlight and heat
export const Arrow: React.FC<{a: V3; b: V3; color: string; r?: number; basic?: boolean}> = ({a, b, color, r = 0.12, basic}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const len = d.length();
  if (len < 0.05) return null;
  const head = Math.min(len * 0.45, r * 5);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const e = new THREE.Euler().setFromQuaternion(q);
  const mid = A.clone().add(d.clone().multiplyScalar((len - head) / 2 / len));
  const tip = A.clone().add(d.clone().multiplyScalar((len - head / 2) / len));
  return (
    <>
      <Solid kind="cyl" dims={[r, r, Math.max(0.01, len - head), 8]} color={color} position={[mid.x, mid.y, mid.z]} rotation={[e.x, e.y, e.z]} basic={basic} cast={false} out={r * 0.5} />
      <Solid kind="cone" dims={[r * 2.4, head, 10]} color={color} position={[tip.x, tip.y, tip.z]} rotation={[e.x, e.y, e.z]} basic={basic} cast={false} out={r * 0.5} />
    </>
  );
};
