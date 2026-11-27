/**
 * HAIZ Lab 003 · Shared Real Asset Loader & Geometry Cache
 *
 * Loads each genuine HAIZ Blender asset (architecture.glb, tree.glb, island.glb, rosettes.bin,
 * real PBR textures) exactly once per session so switching between studies and the multi-angle
 * monochrome gallery is immediate and zero-jank.
 */

import * as THREE from "../../vendor/three/three.module.min.js";
import { GLTFLoader } from "../../vendor/three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "../../vendor/three/addons/libs/meshopt_decoder.module.js";

const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);
const texLoader = new THREE.TextureLoader();

const cache = {
  arch: null,
  tree: null,
  island: null,
  rosettes: null,
  treeMeta: null,
  textures: new Map(),
};

export function loadArchitectureGLB() {
  if (!cache.arch) {
    cache.arch = loader.loadAsync("./assets/models/architecture.glb").then((gltf) => {
      gltf.scene.updateMatrixWorld(true);
      return gltf;
    });
  }
  return cache.arch;
}

export function loadTerminaliaBundle() {
  if (!cache.tree) {
    cache.tree = Promise.all([
      loader.loadAsync("./assets/models/tree.glb"),
      loader.loadAsync("./assets/models/island.glb"),
      fetch("./assets/models/rosettes.bin").then((r) => r.arrayBuffer()).then((buf) => new Float32Array(buf)),
      fetch("./assets/models/tree.json").then((r) => r.json()),
    ]).then(([treeGltf, islandGltf, rosettes, meta]) => ({
      treeScene: treeGltf.scene,
      islandScene: islandGltf.scene,
      rosettes,
      meta,
    }));
  }
  return cache.tree;
}

export function loadTexture(path, { srgb = true, repeat = 1 } = {}) {
  const key = `${path}:${srgb}:${repeat}`;
  if (!cache.textures.has(key)) {
    const p = texLoader.loadAsync(path).then((t) => {
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat, repeat);
      t.needsUpdate = true;
      return t;
    });
    cache.textures.set(key, p);
  }
  return cache.textures.get(key);
}
