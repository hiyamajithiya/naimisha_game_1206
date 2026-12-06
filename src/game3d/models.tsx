import { useGLTF } from '@react-three/drei';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';

/** Mutable animation request, written by the scene's frame loop and read by the model. */
export type Ctl = { anim: 'Idle' | 'Walk' | 'Run' };

/** Quaternius CC0 models (see public/models/LICENCE.txt). Native heights measured offline from the files. */
const H = { deer: 4.3, horse: 4.85, bunny: 3.25, tree2: 2.44, rock: 0.55, well: 1.0 };
const url = (n: keyof typeof H) => `${import.meta.env.BASE_URL}models/${n}.glb`;
// Draco and meshopt are off: the files use neither, and this keeps drei from ever pointing at a decoder CDN.
function useModel(n: keyof typeof H) {
  const gltf = useGLTF(url(n), false, false);
  // The converted files carry a metallic sheen that turns near-black under moonlight; make them matte. Idempotent.
  useMemo(() => Object.values(gltf.materials).forEach((m) => Object.assign(m, { metalness: 0, roughness: 0.9 })), [gltf]);
  return gltf;
}

/** A rigged Quaternius animal with cross-faded Idle/Walk/Run clips. Faces +z. */
export function Animal({ name, height, ctl }: { name: 'deer' | 'horse' | 'bunny'; height: number; ctl: Ctl }) {
  const { scene, animations } = useModel(name);
  const obj = useMemo(() => {
    const o = clone(scene);
    o.traverse((c) => void (c.frustumCulled = false)); // skinned bounds are unreliable under the armature scale
    return o;
  }, [scene]);
  const mixer = useMemo(() => new THREE.AnimationMixer(obj), [obj]);
  const cur = useRef<{ name: string; action: THREE.AnimationAction | null }>({ name: '', action: null });
  useEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(obj);
      cur.current = { name: '', action: null };
    },
    [mixer, obj],
  );
  useFrame((_, dt) => {
    if (ctl.anim !== cur.current.name) {
      const clip = animations.find((a) => a.name.endsWith(`|${ctl.anim}`)) ?? animations.find((a) => a.name === ctl.anim);
      const next = clip ? mixer.clipAction(clip) : null;
      next?.reset().fadeIn(0.2).play();
      cur.current.action?.fadeOut(0.2);
      cur.current = { name: ctl.anim, action: next };
    }
    mixer.update(Math.min(dt, 0.05));
  });
  return <primitive object={obj} scale={height / H[name]} />;
}

/** A static Quaternius prop (tree, rock, well). Geometry and materials are shared between copies. */
export function Prop({ name, height, ...p }: { name: 'tree2' | 'rock' | 'well'; height: number } & ThreeElements['group']) {
  const { scene } = useModel(name);
  const obj = useMemo(() => scene.clone(), [scene]);
  return (
    <group {...p}>
      <primitive object={obj} scale={height / H[name]} />
    </group>
  );
}

// ---- Low-poly primitives for everything the CC0 packs do not have ----

const GEO = { sphere: 'sphereGeometry', box: 'boxGeometry', cyl: 'cylinderGeometry', cone: 'coneGeometry', cap: 'capsuleGeometry' } as const;
type PartProps = { g: keyof typeof GEO; a: number[]; c: string; e?: string; o?: number } & ThreeElements['mesh'];
/** One flat-shaded primitive mesh. `e` makes it glow, `o` makes it see-through. */
export function Part({ g, a, c, e, o = 1, ...p }: PartProps) {
  const Geo = GEO[g] as 'sphereGeometry';
  return (
    <mesh {...p}>
      <Geo args={a as [number]} />
      <meshStandardMaterial color={c} emissive={e ?? '#000'} emissiveIntensity={e ? 1.6 : 0} flatShading roughness={0.9} transparent={o < 1} opacity={o} depthWrite={o === 1} />
    </mesh>
  );
}

/** Soft dark disc under a character, in place of real shadows. */
export const Blob = ({ r }: { r: number }) => (
  <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
    <circleGeometry args={[r, 16]} />
    <meshBasicMaterial color="#04100c" transparent opacity={0.45} depthWrite={false} />
  </mesh>
);

/** The explorer: a child in a kurta (boy) or a long frock with a plait (girl). `ghost` draws the pale water reflection. */
export function Child({ girl, ctl, ghost }: { girl: boolean; ctl: Ctl; ghost?: boolean }) {
  const limbs = useRef<(THREE.Group | null)[]>([]);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current += dt;
    const sw = ctl.anim === 'Idle' ? 0 : Math.sin(t.current * 12) * 0.7;
    limbs.current.forEach((l, i) => l && (l.rotation.x += ((i % 2 ? -sw : sw) - l.rotation.x) * 0.4));
  });
  const o = ghost ? 0.45 : 1;
  const col = (c: string) => (ghost ? '#a8dfe6' : c);
  const cloth = col(girl ? '#c2477a' : '#d9713c'), skin = col('#b97a56'), hair = col('#1c1310');
  const limb = (i: number, x: number, y: number, len: number, c: string) => (
    <group ref={(el) => void (limbs.current[i] = el)} position={[x, y, 0]}>
      <Part g="cap" a={[0.075, len, 3, 8]} c={c} o={o} position-y={-len / 2 - 0.04} />
    </group>
  );
  return (
    <group>
      {limb(0, -0.11, 0.48, 0.3, skin)}
      {limb(1, 0.11, 0.48, 0.3, skin)}
      {limb(2, -0.27, 0.9, 0.26, cloth)}
      {limb(3, 0.27, 0.9, 0.26, cloth)}
      <Part g="cyl" a={[0.17, girl ? 0.36 : 0.27, girl ? 0.62 : 0.52, 10]} c={cloth} o={o} position-y={girl ? 0.68 : 0.72} />
      <Part g="sphere" a={[0.21, 12, 10]} c={skin} o={o} position-y={1.14} />
      <Part g="sphere" a={[0.22, 12, 10]} c={hair} o={o} position={[0, 1.2, -0.04]} scale={[1, 0.85, 1]} />
      {girl && <Part g="cap" a={[0.05, 0.3, 3, 6]} c={hair} o={o} position={[0, 0.92, -0.2]} />}
      {!girl && <Part g="box" a={[0.16, 0.16, 0.08]} c={col('#7a4a2a')} o={o} position={[0.22, 0.62, 0.05]} />}
      <Part g="sphere" a={[0.03, 6, 6]} c={col('#120c0a')} o={o} position={[-0.08, 1.14, 0.19]} />
      <Part g="sphere" a={[0.03, 6, 6]} c={col('#120c0a')} o={o} position={[0.08, 1.14, 0.19]} />
    </group>
  );
}

/** Jugnu the firefly: glowing gold body, dark eyes, two fast wings. Flies at the group's origin. */
export function Jugnu() {
  const wings = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const f = Math.sin(clock.elapsedTime * 46) * 0.7;
    if (wings.current[0]) wings.current[0].rotation.z = 0.5 + f;
    if (wings.current[1]) wings.current[1].rotation.z = -0.5 - f;
  });
  return (
    <group>
      <Part g="sphere" a={[0.16, 10, 8]} c="#f5cf72" e="#ffb347" scale={[1, 0.9, 1.3]} />
      <Part g="sphere" a={[0.11, 8, 8]} c="#5a3a1a" position={[0, 0.03, 0.2]} />
      <Part g="sphere" a={[0.035, 6, 6]} c="#fff" position={[-0.06, 0.06, 0.29]} />
      <Part g="sphere" a={[0.035, 6, 6]} c="#fff" position={[0.06, 0.06, 0.29]} />
      {[-1, 1].map((s, i) => (
        <Part key={s} ref={(el) => void (wings.current[i] = el)} g="sphere" a={[0.2, 8, 6]} c="#dff4ff" o={0.5} position={[s * 0.06, 0.14, -0.02]} scale={[1, 0.08, 0.55]} />
      ))}
    </group>
  );
}

/** Seated monkey, about one unit tall. Faces +z. */
export function Monkey() {
  return (
    <group>
      <Part g="sphere" a={[0.32, 10, 8]} c="#7a5234" position-y={0.34} scale={[1, 1.1, 0.9]} />
      <Part g="sphere" a={[0.24, 10, 8]} c="#7a5234" position-y={0.82} />
      <Part g="sphere" a={[0.17, 10, 8]} c="#d8b48a" position={[0, 0.79, 0.12]} scale={[1, 0.95, 0.7]} />
      <Part g="sphere" a={[0.09, 8, 6]} c="#d8b48a" position={[-0.24, 0.86, 0]} />
      <Part g="sphere" a={[0.09, 8, 6]} c="#d8b48a" position={[0.24, 0.86, 0]} />
      <Part g="sphere" a={[0.03, 6, 6]} c="#120c0a" position={[-0.07, 0.84, 0.23]} />
      <Part g="sphere" a={[0.03, 6, 6]} c="#120c0a" position={[0.07, 0.84, 0.23]} />
      <Part g="cap" a={[0.06, 0.34, 3, 6]} c="#7a5234" position={[-0.3, 0.38, 0.1]} rotation-z={0.3} />
      <Part g="cap" a={[0.06, 0.34, 3, 6]} c="#7a5234" position={[0.3, 0.38, 0.1]} rotation-z={-0.3} />
      <Part g="cap" a={[0.04, 0.6, 3, 6]} c="#7a5234" position={[0.12, 0.42, -0.36]} rotation-x={-0.7} />
    </group>
  );
}

/** Standing lion with a dark mane, calm and upright. Faces +z. */
export function Lion() {
  return (
    <group>
      <Part g="cap" a={[0.36, 0.9, 4, 10]} c="#c8963c" position-y={0.85} rotation-x={Math.PI / 2} />
      {[[-0.22, 0.45], [0.22, 0.45], [-0.22, -0.45], [0.22, -0.45]].map(([x, z]) => (
        <Part key={`${x},${z}`} g="cyl" a={[0.1, 0.09, 0.6, 8]} c="#c8963c" position={[x, 0.3, z]} />
      ))}
      <Part g="sphere" a={[0.5, 10, 8]} c="#7a4a1e" position={[0, 1.15, 0.6]} scale={[1, 1, 0.75]} />
      <Part g="sphere" a={[0.3, 10, 8]} c="#d9a850" position={[0, 1.15, 0.86]} />
      <Part g="box" a={[0.22, 0.16, 0.18]} c="#ecd2a0" position={[0, 1.07, 1.12]} />
      <Part g="sphere" a={[0.04, 6, 6]} c="#ffd27a" e="#ffa64d" position={[-0.12, 1.24, 1.1]} />
      <Part g="sphere" a={[0.04, 6, 6]} c="#ffd27a" e="#ffa64d" position={[0.12, 1.24, 1.1]} />
      <Part g="cap" a={[0.04, 0.7, 3, 6]} c="#c8963c" position={[0, 0.95, -1]} rotation-x={-0.9} />
      <Part g="sphere" a={[0.1, 6, 6]} c="#7a4a1e" position={[0, 1.2, -1.3]} />
    </group>
  );
}

/** Small elephant companion with a tilak on its forehead. Faces +z. */
export function Elephant() {
  return (
    <group>
      <Part g="sphere" a={[0.5, 10, 8]} c="#8d95a3" position-y={0.75} scale={[0.9, 0.85, 1.15]} />
      {[[-0.25, 0.3], [0.25, 0.3], [-0.25, -0.3], [0.25, -0.3]].map(([x, z]) => (
        <Part key={`${x},${z}`} g="cyl" a={[0.13, 0.13, 0.5, 8]} c="#7d8593" position={[x, 0.25, z]} />
      ))}
      <Part g="sphere" a={[0.34, 10, 8]} c="#8d95a3" position={[0, 1, 0.55]} />
      <Part g="cyl" a={[0.3, 0.3, 0.04, 12]} c="#a7aebb" position={[-0.36, 1.02, 0.42]} rotation={[Math.PI / 2, 0, 0.5]} />
      <Part g="cyl" a={[0.3, 0.3, 0.04, 12]} c="#a7aebb" position={[0.36, 1.02, 0.42]} rotation={[Math.PI / 2, 0, -0.5]} />
      <Part g="cyl" a={[0.1, 0.06, 0.6, 8]} c="#8d95a3" position={[0, 0.7, 0.86]} rotation-x={-0.25} />
      <Part g="sphere" a={[0.035, 6, 6]} c="#120c0a" position={[-0.15, 1.08, 0.84]} />
      <Part g="sphere" a={[0.035, 6, 6]} c="#120c0a" position={[0.15, 1.08, 0.84]} />
      <Part g="sphere" a={[0.05, 6, 6]} c="#ffd27a" e="#ffb347" position={[0, 1.2, 0.84]} />
    </group>
  );
}

/** Banyan: thick trunk, wide layered canopy and hanging aerial roots. */
export function Banyan() {
  return (
    <group>
      <Part g="cyl" a={[0.7, 1, 3.4, 9]} c="#4a3527" position-y={1.7} />
      {[[0, 4.4, 0, 3.4], [-2, 3.9, 0.6, 2.3], [2.1, 4, -0.4, 2.4], [0.4, 4, 1.8, 2.1]].map(([x, y, z, r]) => (
        <Part key={`${x},${z}`} g="sphere" a={[r, 9, 7]} c="#2f5b3c" position={[x, y, z]} scale={[1, 0.5, 1]} />
      ))}
      {[[-2.3, 0.9], [-1.4, 1.9], [1.6, 1.6], [2.5, 0.3], [0.6, 2.4], [-0.6, -1.9]].map(([x, z]) => (
        <Part key={`${x},${z}`} g="cyl" a={[0.05, 0.07, 3.3, 5]} c="#5b4633" position={[x, 1.65, z]} />
      ))}
    </group>
  );
}
