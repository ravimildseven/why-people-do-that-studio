import React, {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {toonRamp} from '../../../src/three/kit';

// Loads a .glb modelled in Sculta (or anything glTF) and restyles it in the channel look:
// each mesh keeps its base colour but gets the toon ramp, and an ink inverted hull pushed out along
// smoothed normals (so hard-edged Sculta meshes don't crack at the corners).
const INK = '#1c1f1c';

const inkHull = (outline: number) => {
  const m = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOut = {value: outline};
    sh.vertexShader = 'uniform float uOut;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uOut;');
  };
  return m;
};

export const useGlb = (file: string) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [handle] = useState(() => delayRender('glb ' + file));
  useEffect(() => {
    new GLTFLoader().load(
      staticFile(file),
      (g) => {
        setScene(g.scene);
        continueRender(handle);
      },
      undefined,
      (e) => {
        console.error(e);
        continueRender(handle);
      },
    );
  }, [file, handle]);
  return scene;
};

// Restyled copy of the loaded scene. `outline` in metres; parts whose name matches `noOutline` (e.g. glass) skip the hull.
export const GlbModel: React.FC<{file: string; outline?: number; noOutline?: RegExp; hide?: RegExp; position?: [number, number, number]; rotation?: [number, number, number]; scale?: number}> = ({file, outline = 0.008, noOutline = /glass|jar_/, hide, position, rotation, scale = 1}) => {
  const src = useGlb(file);
  const obj = useMemo(() => {
    if (!src) return null;
    // Sculta re-uses one mesh for identical shapes and places the copies with node transforms (sometimes scaled).
    // Bake every node transform into its own geometry so outline hulls offset in true metres.
    const srcRoot = src.clone(true);
    srcRoot.updateMatrixWorld(true);
    const root = new THREE.Group();
    srcRoot.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const baked = new THREE.Mesh(m.geometry.clone().applyMatrix4(m.matrixWorld), m.material);
      baked.name = m.name || m.parent?.name || '';
      root.add(baked);
    });
    const add: [THREE.Object3D, THREE.Mesh][] = [];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (hide && hide.test(mesh.name + ' ' + (mesh.parent?.name || ''))) {
        mesh.visible = false;
        return;
      }
      const old = mesh.material as THREE.MeshStandardMaterial;
      const alpha = old.opacity ?? 1;
      const glass = alpha < 0.99 || old.transparent;
      mesh.material = new THREE.MeshToonMaterial({color: old.color.clone(), gradientMap: toonRamp, transparent: glass, opacity: glass ? Math.max(0.18, alpha * 0.6) : 1, depthWrite: !glass});
      mesh.castShadow = !glass;
      mesh.receiveShadow = !glass;
      const name = (mesh.name || '') + ' ' + (mesh.parent?.name || '');
      if (!glass && !noOutline.test(name)) {
        const g = mergeVertices(mesh.geometry.clone().deleteAttribute('normal').deleteAttribute('uv') as THREE.BufferGeometry, 1e-4);
        g.computeVertexNormals();
        const hull = new THREE.Mesh(g, inkHull(outline));
        add.push([mesh, hull]);
      }
    });
    for (const [m, h] of add) m.add(h);
    return root;
  }, [src, outline, noOutline, hide]);
  if (!obj) return null;
  return <primitive object={obj} position={position} rotation={rotation} scale={scale} />;
};
