import { Sparkles } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { DIALOGUES } from '../content/dialogues';
import { sfx, setWater, voice } from '../game/audio';
import { getMove, input } from '../game/input';
import {
  BANYAN, BIG_TREE, DEER, GATHERING, INTERACT_RADIUS, LAMPS, LAMP_RADIUS, LION, MONKEY, OBSTACLES, PATHS, POND, POND_EDGE,
  RABBIT_AT_WELL, SPAWN, STONES_X, STONE_Y, TRAILS, WELL, WORLD, inPond, rng,
} from '../game/map';
import { REFLECTION_CONFIG } from '../game/puzzles/reflection';
import { openPuzzle, selectStone, setAnchor, shineLight, startDialogue, store } from '../state/store';
import { Animal, Banyan, Blob, Child, Elephant, Jugnu, Lion, Monkey, Part, Prop, type Ctl } from './models';

/** 2D world pixels (map.ts) to 3D units. World (x, y) lies on the ground plane as (x, 0, z). */
const S = 0.02;
const SPEED = 220;
type P = { x: number; y: number };
type V3 = [number, number, number];
type Target = P & { r: number; act: () => void; mark: boolean; markY: number };
const at = (p: P, h = 0): V3 => [p.x * S, h, p.y * S];
const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

const TREES = [
  ...OBSTACLES.map((o, i) => ({ ...o, h: 3.4 + (i % 4) * 0.4, i })).filter((o) => o.kind === 'tree'),
  { ...BIG_TREE, h: 6, i: 999 },
];
const ROCKS = [
  ...OBSTACLES.filter((o) => o.kind === 'rock'),
  // the lion's den
  ...[[-96, 14], [92, 20], [-40, 44], [44, 48]].map(([dx, dy]) => ({ x: LION.x + dx, y: LION.y + dy })),
];
/** Scenery outside the walkable world (west, north, east) so the forest has no visible edge. None to the south: the camera sits there. */
const BORDER = (() => {
  const r = rng(7), out: (P & { h: number })[] = [];
  for (let i = 0; i < 54; i++) {
    const band = i % 3, u = r(), v = r();
    out.push({
      x: band === 0 ? -80 - u * 420 : band === 1 ? WORLD.w + 80 + u * 420 : -400 + u * (WORLD.w + 800),
      y: band === 2 ? -40 - v * 480 : -300 + v * (WORLD.h + 300),
      h: 4 + r() * 2.5,
    });
  }
  return out;
})();

/** Turn an object toward a heading (radians about y) by the shortest way. */
function turn(o: THREE.Object3D, want: number, k: number) {
  const d = want - o.rotation.y;
  o.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, k);
}

function Scene() {
  const { avatar, companion } = useMemo(() => store.get(), []);
  const fly = companion === 'jugnu';
  const r = useRef<Record<string, THREE.Object3D | null>>({}).current;
  const ref = (k: string) => (el: THREE.Object3D | null) => void (r[k] = el);
  const ctl = useRef({ player: { anim: 'Idle' } as Ctl, rabbit: { anim: 'Idle' } as Ctl, deer: { anim: 'Idle' } as Ctl, comp: { anim: 'Idle' } as Ctl }).current;
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const g = useRef({
    t: 0, px: SPAWN.x, py: SPAWN.y, dir: 1, face: Math.PI, stepT: 0,
    rx: GATHERING.x, ry: GATHERING.y, rabbitStill: true,
    cx: SPAWN.x + 60, cy: SPAWN.y, boost: 0,
    cine: 0, roared: false, roarDone: false, wasOpen: false, cheered: false, lotus: false, saved: { x: 0, y: 0 },
    look: new THREE.Vector3(SPAWN.x * S, 0, SPAWN.y * S), camReady: false,
  }).current;

  // Smoke-test hook, only with ?debug in the URL: lets a browser script place the avatar (same shape as the 2D hook).
  useEffect(() => {
    if (!new URLSearchParams(location.search).has('debug')) return;
    const hook = {
      get x() { return g.px; }, set x(v: number) { g.px = v; },
      get y() { return g.py; }, set y(v: number) { g.py = v; },
      setPosition(x: number, y: number) { g.px = x; g.py = y; },
    };
    Object.assign(window, { __player: hook });
    return () => void delete (window as { __player?: unknown }).__player;
  }, [g]);

  const blocked = (x: number, y: number) => {
    if (x < 24 || x > WORLD.w - 24 || y < 70 || y > WORLD.h - 14) return true;
    if (inPond(x, y, 8)) return true;
    const hit = (cx: number, cy: number, rad: number) => (x - cx) ** 2 + (y - cy) ** 2 < rad * rad;
    if (hit(WELL.x, WELL.y - 12, 52) || hit(BANYAN.x, BANYAN.y - 6, 46) || hit(BIG_TREE.x, BIG_TREE.y - 6, 30)) return true;
    if (hit(LION.x, LION.y + 10, 135)) return true;
    if (hit(DEER.x, DEER.y, 30) || hit(MONKEY.x, MONKEY.y, 26) || (g.rabbitStill && hit(g.rx, g.ry, 24))) return true;
    return OBSTACLES.some((o) => hit(o.x, o.y - 6, o.r + 10));
  };

  // The whole game step, ported from ForestScene.update. Logic stays in 2D map pixels; only drawing uses 3D units.
  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = (g.t += dt);
    const s = store.get(), q = s.quest, pz = s.puzzle;
    if (g.cine && (g.cine += dt) > 3.05) g.cine = 0;
    const cine = g.cine > 0;
    const paused = !!s.dialogue || pz.open || !!s.loreOpen || cine;
    const speaker = s.dialogue && DIALOGUES[s.dialogue.id].speaker;
    const p = { x: g.px, y: g.py };

    // Puzzle open/close: the avatar steps onto the stones and the camera centres on the pond.
    if (pz.open !== g.wasOpen) {
      g.wasOpen = pz.open;
      if (pz.open) {
        g.saved = { ...p };
        p.x = STONES_X[pz.selectedStone];
        p.y = STONE_Y - 4;
      } else Object.assign(p, g.saved);
    }
    if (pz.lightUsed && !g.lotus) {
      g.lotus = true;
      g.boost = 2.4;
    }
    if (pz.solved && !g.cheered) {
      g.cheered = true;
      g.boost = 2.4;
    }
    g.boost = Math.max(0, g.boost - dt * 1.85);

    let moving = false;
    if (pz.open) {
      const tx = STONES_X[pz.selectedStone];
      if (Math.abs(tx - p.x) > 1) g.dir = tx > p.x ? 1 : -1;
      moving = Math.abs(tx - p.x) > 2;
      p.x += (tx - p.x) * Math.min(1, dt * 10);
      g.face = moving ? (g.dir * Math.PI) / 2 : 0; // standing still, the explorer looks down at the water
    } else if (!paused) {
      // Flat collision at the feet; each axis is tried separately so the player slides along obstacles.
      const m = getMove();
      const nx = p.x + m.x * SPEED * dt, ny = p.y + m.y * SPEED * dt;
      if (!blocked(nx, p.y)) p.x = nx;
      if (!blocked(p.x, ny)) p.y = ny;
      if (m.x) g.dir = m.x > 0 ? 1 : -1;
      moving = m.x !== 0 || m.y !== 0;
      if (moving) {
        g.face = Math.atan2(m.x, m.y);
        if ((g.stepT -= dt) <= 0) {
          g.stepT = 0.27;
          sfx('step');
        }
      }
    }
    g.px = p.x;
    g.py = p.y;
    ctl.player.anim = moving ? 'Walk' : 'Idle';
    const player = r.player!;
    player.position.set(p.x * S, (pz.open ? 0.14 : 0) + (moving ? Math.abs(Math.sin(t * 12)) * 0.05 : 0), p.y * S);
    turn(player, g.face, dt * 12);

    // The reflection is the avatar mirrored onto the water in front of the stones. It moves because the player moves.
    const refl = r.reflection!;
    refl.visible = pz.open;
    refl.position.set(p.x * S + Math.sin(t * 3) * 0.03, 0.22, STONE_Y * S + 0.5);
    refl.scale.y = 1 + Math.sin(t * 4) * 0.02;
    refl.children[0].rotation.y = Math.PI - player.rotation.y;
    r.ring!.visible = pz.open;
    r.ring!.position.set(STONES_X[pz.selectedStone] * S, 0.16, STONE_Y * S);

    // A tree between the camera and the avatar sinks down so the player is never hidden.
    for (const tr of TREES) {
      const o = r[`tree${tr.i}`];
      if (!o) continue;
      const hides = tr.y > p.y && tr.y - p.y < 400 && Math.abs(tr.x - p.x) < 120;
      o.scale.y += ((hides ? 0.25 : 1) - o.scale.y) * Math.min(1, dt * 8);
    }

    const atWell = q === 'PLAN' || q === 'RESOLUTION' || q === 'COMPLETE';
    // Rabbit walks with the player to the pond, then runs ahead to the well. He never teleports.
    const follow = q === 'REFLECTION';
    const rp = follow ? { x: p.x - g.dir * 62, y: p.y + 16 } : atWell ? RABBIT_AT_WELL : GATHERING;
    const rab = { x: g.rx, y: g.ry };
    const rd = dist(rp, rab);
    const hopping = rd > 8 && !pz.open && !s.dialogue;
    const rabbit = r.rabbit!;
    if (hopping) {
      const step = Math.min(rd, (follow ? Math.max(150, rd * 3) : 300) * dt);
      rab.x = g.rx += ((rp.x - rab.x) / rd) * step;
      rab.y = g.ry += ((rp.y - rab.y) / rd) * step;
      turn(rabbit, Math.atan2(rp.x - rab.x, rp.y - rab.y), dt * 10);
    }
    g.rabbitStill = !follow && !hopping;
    ctl.rabbit.anim = hopping ? 'Run' : 'Idle';

    /** Animals are alive: they turn to face the player, bounce while they speak and perk up when the player comes close. */
    const react = (o: THREE.Object3D, a: P, speaking: boolean, busy = false) => {
      if (!busy) turn(o, Math.atan2(p.x - a.x, p.y - a.y), dt * 5);
      o.position.set(a.x * S, speaking ? Math.abs(Math.sin(t * 9)) * 0.14 : !busy && dist(p, a) < 230 ? Math.abs(Math.sin(t * 4.5)) * 0.05 : 0, a.y * S);
    };
    react(rabbit, rab, speaker === 'rabbit', hopping);
    react(r.deer!, DEER, speaker === 'deer');
    react(r.monkey!, MONKEY, speaker === 'monkey');

    // The lion prowls along his rocks and glares at anyone who comes near.
    const lion = r.lion!, lionNear = dist(p, LION) < 340;
    if (!cine) lion.position.x = (LION.x + Math.sin(t * 0.45) * 44) * S;
    const lionAt = { x: lion.position.x / S, y: LION.y };
    turn(lion, lionNear ? Math.atan2(p.x - lionAt.x, p.y - lionAt.y) : (Math.cos(t * 0.45) > 0 ? 1 : -1) * (Math.PI / 2), dt * 3);
    // Cut-scene: the camera sweeps to the den, the lion rears and roars, the ground shakes, then the camera returns.
    const roaring = g.cine > 0.85 && g.cine < 1.75;
    if (g.cine > 0.85 && !g.roarDone) {
      g.roarDone = true;
      voice('lion');
    }
    lion.position.y = roaring ? Math.abs(Math.sin((g.cine - 0.85) * 7)) * 0.5 : Math.abs(Math.sin(t * (lionNear ? 5 : 2.4))) * (lionNear ? 0.1 : 0.04);

    const inZone = dist(p, POND) < POND.zone;
    setWater(1 - (dist(p, POND) - 200) / 700);
    if (q === 'REFLECTION' && inZone && !s.pondIntroSeen && !paused) {
      store.set({ pondIntroSeen: true });
      startDialogue('pondIntro');
    }

    // First time the player comes close to the den, the lion roars and the ground trembles.
    if (!g.roared && !paused && dist(p, LION) < 310) {
      g.roared = true;
      g.cine = 0.001;
    }

    const seen = (a: P) => dist(p, a) < 330;
    const targets: Target[] = [];
    const R = INTERACT_RADIUS;
    if (atWell) targets.push({ ...rab, r: R, act: () => startDialogue('well'), mark: q === 'PLAN', markY: 66 });
    else if (!follow) targets.push({ ...rab, r: R, act: () => startDialogue('rabbit1'), mark: q === 'ARRIVAL', markY: 66 });
    if (q !== 'ARRIVAL') {
      targets.push({ ...DEER, r: R, act: () => startDialogue('deer'), mark: q === 'INVESTIGATE' && !s.talked.deer && seen(DEER), markY: 78 });
      targets.push({ ...MONKEY, r: R, act: () => startDialogue('monkey'), mark: q === 'INVESTIGATE' && !s.talked.monkey && seen(MONKEY), markY: 64 });
    }
    if (q === 'REFLECTION' && !pz.solved)
      targets.push({ x: POND.x, y: POND.y, r: POND.zone, act: openPuzzle, mark: true, markY: POND.y - POND_EDGE.y + 30 });
    const near = targets.filter((tg) => dist(p, tg) < tg.r).sort((a, b) => Number(b.mark) - Number(a.mark))[0];
    const goal = targets.find((tg) => tg.mark);

    const marker = r.marker!;
    marker.visible = !!goal && !pz.open;
    if (goal) marker.position.set(goal.x * S, Math.min(goal.markY, 80) * S + 0.45 + Math.sin(t * 5) * 0.1, goal.y * S);
    marker.rotation.y = t * 2;

    const can = !!near && !paused && q !== 'RESOLUTION';
    if (can !== s.canInteract) store.set({ canInteract: can });

    if (input.interactPressed) {
      input.interactPressed = false;
      if (can) near.act();
    }
    if (input.lightPressed) {
      input.lightPressed = false;
      if (!paused) {
        const lamp = LAMPS.find((l) => !s.loreFound.includes(l.id) && dist(p, l) < LAMP_RADIUS);
        shineLight(inZone, lamp?.id);
        g.boost = 2.4;
      }
    }
    LAMPS.forEach((l, i) => {
      const lit = s.loreFound.includes(l.id);
      r[`flame${i}`]!.visible = lit;
      (r[`lamp${i}`] as THREE.PointLight).intensity = lit ? 16 + Math.sin(t * 9 + l.x) * 2 : 0;
    });
    r.lotus!.visible = pz.lightUsed;
    r.lotus!.scale.setScalar(1 + Math.sin(t * 3.5) * 0.12);
    (r.pondLight as THREE.PointLight).intensity = pz.open ? (pz.lightUsed ? 16 : 6) : 0;

    // The companion eases to a spot beside the player, on the side of the current objective, so it doubles as a guide.
    const side = goal && !pz.open ? (goal.x >= p.x ? 1 : -1) : 1;
    const tx = p.x + side * (fly ? 62 : 76), ty = p.y + (fly ? 0 : 6);
    const far = Math.hypot(tx - g.cx, ty - g.cy);
    const k = Math.min(1, dt * (fly ? 4 : 5));
    const comp = r.comp!;
    if (!fly && far > 8) turn(comp, Math.atan2(tx - g.cx, ty - g.cy), dt * 8);
    else turn(comp, side * (fly ? 0.9 : 0.5), dt * 4);
    g.cx += (tx - g.cx) * k;
    g.cy += (ty - g.cy) * k;
    comp.position.set(g.cx * S, fly ? 1.55 + Math.sin(t * 3) * 0.14 : 0, g.cy * S);
    ctl.comp.anim = far > 8 ? 'Walk' : 'Idle';
    // The Light of Discovery: a warm light the companion carries; it throbs at the pond and flares when used.
    const strong = q === 'REFLECTION' && inZone;
    const pulse = Math.sin(t * (strong ? 9 : 3.2)) * (strong ? 0.22 : 0.08);
    (r.light as THREE.PointLight).intensity = 26 * (1 + pulse) + g.boost * 45;
    r.halo!.scale.setScalar(1 + pulse * 2 + g.boost * 0.9);

    // Camera: above and behind the avatar, looking slightly down. Closer for conversations, over the pond for the puzzle.
    const onLion = cine && g.cine < 2.4;
    const focus = onLion ? at(lionAt, 0.8) : pz.open ? at(POND, 0) : at(p, 0.9);
    const zoom = onLion ? 0.62 : pz.open ? 0.95 : s.dialogue ? 0.82 : 1;
    const ck = g.camReady ? Math.min(1, dt * 4) : 1;
    g.camReady = true;
    g.look.lerp(tmp.set(...focus), ck);
    camera.position.lerp(tmp.set(g.look.x, g.look.y + 6.6 * zoom, g.look.z + 10 * zoom), ck);
    camera.lookAt(g.look);
    camera.updateMatrixWorld(); // so the projection below uses this frame's view
    if (roaring) camera.position.x += (Math.random() - 0.5) * 0.16;

    // Speech bubble anchor: the speaker's head, projected to 0..1 of the view.
    if (s.dialogue) {
      const head =
        speaker === 'jugnu' ? tmp.copy(comp.position).setY(fly ? comp.position.y + 0.3 : 1.7)
        : speaker === 'deer' ? tmp.set(...at(DEER, 1.7))
        : speaker === 'monkey' ? tmp.set(...at(MONKEY, 1.2))
        : tmp.set(...at(rab, 1.1));
      head.project(camera);
      setAnchor((head.x + 1) / 2, (1 - head.y) / 2);
    }
  });

  const strip = ([a, b]: [P, P], w: number, c: string, key: string) => (
    <mesh key={key} position={[((a.x + b.x) / 2) * S, 0.01, ((a.y + b.y) / 2) * S]} rotation={[-Math.PI / 2, 0, -Math.atan2(b.y - a.y, b.x - a.x)]}>
      <planeGeometry args={[dist(a, b) * S + w, w]} />
      <meshStandardMaterial color={c} roughness={1} />
    </mesh>
  );
  const markX = STONES_X[REFLECTION_CONFIG.markStone] * S, lotusZ = (STONE_Y + 78) * S;

  return (
    <>
      <color attach="background" args={['#0a2029']} />
      <fog attach="fog" args={['#0a2029', 13, 44]} />
      <hemisphereLight args={['#7f9fd0', '#1d4a38', 1]} />
      <directionalLight color="#a9c4ff" intensity={1.7} position={[-12, 22, 8]} />

      <mesh rotation-x={-Math.PI / 2} position={at({ x: WORLD.w / 2, y: WORLD.h / 2 })}>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial color="#23513a" roughness={1} />
      </mesh>
      {PATHS.map((seg, i) => strip(seg, 1.3, '#5a5a3c', `p${i}`))}
      {TRAILS.map((seg, i) => strip(seg, 0.7, '#3d5a3c', `t${i}`))}

      {TREES.map((o) => (
        <Prop key={o.i} ref={ref(`tree${o.i}`)} name="tree2" height={o.h} position={at(o)} rotation-y={o.i * 2.4} />
      ))}
      {BORDER.map((o, i) => (
        <Prop key={i} name="tree2" height={o.h} position={at(o)} rotation-y={i * 1.7} />
      ))}
      {ROCKS.map((o, i) => (
        <Prop key={i} name="rock" height={0.8 + (i % 3) * 0.2} position={at(o)} rotation-y={i * 1.3} />
      ))}
      <Prop name="well" height={1.9} position={at(WELL)} rotation-y={-0.5} />
      <group position={at(BANYAN)}>
        <Banyan />
      </group>

      {/* Pond, stepping stones, and what the Light reveals */}
      <mesh rotation-x={-Math.PI / 2} position={at(POND, 0.015)} scale={[(POND.rx + 14) * S, (POND.ry + 14) * S, 1]}>
        <circleGeometry args={[1, 40]} />
        <meshStandardMaterial color="#3b3a2c" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={at(POND, 0.03)} scale={[POND.rx * S, POND.ry * S, 1]}>
        <circleGeometry args={[1, 40]} />
        <meshStandardMaterial color="#1d5f7a" emissive="#0b3350" emissiveIntensity={0.6} roughness={0.75} />
      </mesh>
      {STONES_X.map((x, i) => (
        <Part key={x} g="cyl" a={[0.55, 0.62, 0.14, 10]} c="#8b8f8a" position={[x * S, 0.07, STONE_Y * S]} onPointerDown={() => selectStone(i)} />
      ))}
      <mesh ref={ref('ring')} rotation-x={-Math.PI / 2} visible={false}>
        <torusGeometry args={[0.66, 0.05, 8, 28]} />
        <meshBasicMaterial color="#f5cf72" />
      </mesh>
      <group ref={ref('lotus')} position={[markX, 0.08, lotusZ]} visible={false}>
        <group scale={1.9}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Part key={i} g="sphere" a={[0.2, 8, 6]} c="#ffe08a" e="#ffc04a" position={[Math.sin(i * 1.257) * 0.22, 0, Math.cos(i * 1.257) * 0.22]} scale={[0.6, 0.15, 1]} rotation-y={i * 1.257} />
        ))}
        <Part g="sphere" a={[0.1, 8, 6]} c="#fff3c4" e="#ffd27a" scale={[1, 0.4, 1]} />
        </group>
      </group>
      <pointLight ref={ref('pondLight')} color="#bfe6ff" intensity={0} distance={14} position={at(POND, 3)} />
      <group ref={ref('reflection')} rotation-x={Math.PI / 2} visible={false}>
        <group>
          <Child girl={avatar === 'girl'} ctl={ctl.player} ghost />
        </group>
      </group>

      {/* Story lamps: unlit clay diyas until the Light wakes them */}
      {LAMPS.map((l, i) => (
        <group key={l.id} position={at(l)} scale={1.8}>
          <Part g="cyl" a={[0.2, 0.1, 0.12, 10]} c="#a8552f" position-y={0.06} />
          <Part ref={ref(`flame${i}`)} g="cone" a={[0.07, 0.24, 8]} c="#ffd27a" e="#ffb347" position-y={0.26} visible={false} />
          <pointLight ref={ref(`lamp${i}`)} color="#ffb347" intensity={0} distance={9} position-y={0.6} />
        </group>
      ))}

      {/* Cast. Tap an animal to hear its call. */}
      <group ref={ref('rabbit')} position={at(GATHERING)} onPointerDown={() => voice('rabbit')}>
        <Blob r={0.35} />
        <Animal name="bunny" height={0.95} ctl={ctl.rabbit} />
      </group>
      <group ref={ref('deer')} position={at(DEER)} onPointerDown={() => voice('deer')}>
        <Blob r={0.55} />
        <Animal name="deer" height={1.6} ctl={ctl.deer} />
      </group>
      <group ref={ref('monkey')} position={at(MONKEY)} onPointerDown={() => voice('monkey')}>
        <Blob r={0.4} />
        <Monkey />
      </group>
      <group ref={ref('lion')} position={at(LION)} onPointerDown={() => voice('lion')}>
        <Blob r={0.9} />
        <group scale={1.25}>
          <Lion />
        </group>
      </group>

      <group ref={ref('player')} position={at(SPAWN)}>
        <Blob r={0.32} />
        <Child girl={avatar === 'girl'} ctl={ctl.player} />
      </group>
      <group ref={ref('comp')} position={at({ x: SPAWN.x + 60, y: SPAWN.y })} onPointerDown={() => voice(companion)}>
        {fly ? <Jugnu /> : <Blob r={0.5} />}
        {(companion === 'unicorn' || companion === 'pony') && <Animal name="horse" height={1.45} ctl={ctl.comp} />}
        {companion === 'unicorn' && <Part g="cone" a={[0.05, 0.36, 6]} c="#ffe9a0" e="#ffc04a" position={[0, 1.6, 0.62]} rotation-x={0.5} />}
        {companion === 'elephant' && <Elephant />}
        <group position={fly ? [0, 0, 0] : [0, 1.7, 0.6]}>
          <pointLight ref={ref('light')} color="#ffc860" intensity={26} distance={16} />
          <mesh ref={ref('halo')}>
            <sphereGeometry args={[0.3, 12, 10]} />
            <meshBasicMaterial color="#ffc860" transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      </group>
      <mesh ref={ref('marker')} visible={false}>
        <octahedronGeometry args={[0.2]} />
        <meshBasicMaterial color="#ffd27a" />
      </mesh>

      <Sparkles count={140} scale={[WORLD.w * S, 3, WORLD.h * S]} position={at({ x: WORLD.w / 2, y: WORLD.h / 2 }, 1.8)} size={5} speed={0.35} color="#ffe9a0" />
    </>
  );
}

/** The forest in 3D. Drives the same store and input as the Phaser ForestScene; the React DOM layer on top is unchanged. */
export default function Forest3D() {
  return (
    <div className="canvas">
      <Canvas dpr={[1, 1.5]} camera={{ fov: 42, near: 0.5, far: 90 }}>
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  );
}
