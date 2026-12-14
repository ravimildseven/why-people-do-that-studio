import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {toonRamp, V3} from './kit';

// Loads a .glb (sets are modelled in Sculta: episodes/<id>/.../*.sculta) and restyles it in the channel look:
// each part keeps its base colour but gets the toon ramp, plus an ink inverted hull pushed out along smoothed
// normals (so hard-edged meshes don't crack at corners). Parts are addressed by their Sculta names.
//
// Per-frame overrides (`xf`): colour, visibility, and a transform about a pivot (default: the part's bottom-centre):
//   M = T(pivot + pos) · R(rot) · S(scale) · T(−pivot)
// Give several parts the same pivot to move them as one (kadai + oil + ladle; jar + oil + lid).
const INK = '#1c1f1c';

export type PartXf = {color?: string; visible?: boolean; pos?: V3; rot?: V3; scale?: V3; pivot?: V3};

const inkHull = (outline: number) => {
  const m = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOut = {value: outline};
    sh.vertexShader = 'uniform float uOut;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uOut;');
  };
  return m;
};

const cache = new Map<string, Promise<THREE.Group>>();
const loadGlb = (file: string) => {
  if (!cache.has(file)) cache.set(file, new Promise((res, rej) => new GLTFLoader().load(staticFile(file), (g) => res(g.scene), undefined, rej)));
  return cache.get(file)!;
};

export const useGlb = (file: string) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender('glb ' + file));
  useEffect(() => {
    loadGlb(file)
      .then((g) => {
        setScene(g);
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [file, handle]);
  return scene;
};

type Part = {mesh: THREE.Mesh; base: THREE.Color; bottom: THREE.Vector3; mat: THREE.MeshToonMaterial};

// Restyled copy of the loaded scene. `outline` in metres; parts whose name matches `noOutline` skip the hull.
export const GlbModel: React.FC<{file: string; outline?: number; noOutline?: RegExp; hide?: RegExp; xf?: Record<string, PartXf>; position?: V3; rotation?: V3; scale?: number}> = ({file, outline = 0.008, noOutline = /glass|sky|grout/, hide, xf, position, rotation, scale = 1}) => {
  const src = useGlb(file);
  const built = useMemo(() => {
    if (!src) return null;
    // bake every node transform into its own geometry (Sculta re-uses meshes for identical shapes and places the
    // copies with node transforms, sometimes scaled) so outline hulls offset in true metres
    const srcRoot = src.clone(true);
    srcRoot.updateMatrixWorld(true);
    const root = new THREE.Group();
    const parts = new Map<string, Part>();
    srcRoot.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const name = m.name || m.parent?.name || '';
      const old = m.material as THREE.MeshStandardMaterial;
      const alpha = old.opacity ?? 1;
      const glass = alpha < 0.99 || old.transparent;
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      const mat = new THREE.MeshToonMaterial({color: old.color.clone(), gradientMap: toonRamp, transparent: glass, opacity: glass ? Math.max(0.18, alpha * 0.6) : 1, depthWrite: !glass});
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = name;
      mesh.castShadow = !glass;
      mesh.receiveShadow = !glass;
      mesh.matrixAutoUpdate = false;
      if (!glass && !noOutline.test(name)) {
        const g = mergeVertices(geo.clone().deleteAttribute('normal').deleteAttribute('uv') as THREE.BufferGeometry, 1e-4);
        g.computeVertexNormals();
        mesh.add(new THREE.Mesh(g, inkHull(outline)));
      }
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      parts.set(name, {mesh, base: old.color.clone(), mat, bottom: new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2)});
      root.add(mesh);
    });
    return {root, parts};
  }, [src, outline, noOutline]);

  if (!built) return null;
  // apply this frame's overrides (cheap: no rebuild)
  const T = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Matrix4(), B = new THREE.Matrix4();
  built.parts.forEach((p, name) => {
    const o = xf?.[name];
    p.mesh.visible = !(hide && hide.test(name)) && o?.visible !== false;
    p.mat.color.copy(o?.color ? new THREE.Color(o.color) : p.base);
    if (o && (o.pos || o.rot || o.scale)) {
      const pv = o.pivot ? new THREE.Vector3(...o.pivot) : p.bottom;
      const d = o.pos ?? [0, 0, 0];
      T.makeTranslation(pv.x + d[0], pv.y + d[1], pv.z + d[2]);
      R.makeRotationFromEuler(new THREE.Euler(...(o.rot ?? [0, 0, 0])));
      S.makeScale(...(o.scale ?? [1, 1, 1]));
      B.makeTranslation(-pv.x, -pv.y, -pv.z);
      p.mesh.matrix.copy(T).multiply(R).multiply(S).multiply(B);
    } else p.mesh.matrix.identity();
    p.mesh.matrixWorldNeedsUpdate = true;
  });
  return <primitive object={built.root} position={position} rotation={rotation} scale={scale} />;
};

// the same override for several parts (moves them as one about a shared pivot)
export const group = (names: string[], o: PartXf): Record<string, PartXf> => Object.fromEntries(names.map((n) => [n, o]));
