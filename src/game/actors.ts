import * as Phaser from 'phaser';
import type { Avatar, CompanionId } from '../state/types';
import { sfx, voice } from './audio';
import { getMove } from './input';
import { glow, prop, sprite } from './sprites';

const SPEED = 220;

export class Player {
  root: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Image;
  dir = 1;
  private t = 0;
  private stepT = 0;
  private gait = 0;
  private face = 1;
  private vx = 0;
  private vy = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, avatar: Avatar) {
    const p = prop(scene, avatar === 'girl' ? 'girl' : 'player', x, y, 46);
    this.root = p.root;
    this.body = glow(p.img, 0xbfe6ff, 1.2); // moonlit rim so the avatar reads against the dark forest
  }

  /**
   * Smooth walking: speed eases in and out, and round obstacles push the avatar aside (`resolve`),
   * so walking into a tree glides around it instead of stopping dead. `blocked` is the hard edge of the world.
   */
  move(dt: number, blocked: (x: number, y: number) => boolean, resolve?: (x: number, y: number) => { x: number; y: number }) {
    const m = getMove(), k = Math.min(1, dt * 11);
    this.vx += (m.x * SPEED - this.vx) * k;
    this.vy += (m.y * SPEED - this.vy) * k;
    let nx = this.root.x + this.vx * dt, ny = this.root.y + this.vy * dt;
    if (resolve) ({ x: nx, y: ny } = resolve(nx, ny));
    if (!blocked(nx, this.root.y)) this.root.x = nx;
    else this.vx = 0;
    if (!blocked(this.root.x, ny)) this.root.y = ny;
    else this.vy = 0;
    if (Math.abs(m.x) > 0.15) this.dir = m.x > 0 ? 1 : -1;
    const moving = Math.hypot(this.vx, this.vy) > 30;
    if (moving && (this.stepT -= dt) <= 0) {
      this.stepT = 0.3;
      sfx('step');
    }
    this.animate(dt, moving);
  }

  /** Stand still (conversation, cut-scene): no leftover speed when control returns. */
  halt(dt: number) {
    this.vx = this.vy = 0;
    this.animate(dt, false);
  }

  /** Walk cycle from tweened transforms: hop, squash-and-stretch and a slight lean. */
  animate(dt: number, moving: boolean) {
    this.t += dt;
    // `gait` eases between standing and walking, so the bob fades in and out instead of snapping
    this.gait += ((moving ? 1 : 0) - this.gait) * Math.min(1, dt * 10);
    this.face += (this.dir - this.face) * Math.min(1, dt * 14); // turn round smoothly instead of flipping in one frame
    const step = Math.sin(this.t * 11), g = this.gait;
    this.body.y = -(step * step) * 4 * g;
    this.body.setScale(0.5 * (Math.abs(this.face) < 0.15 ? 0.15 * this.dir : this.face), 0.5 * (1 + Math.cos(this.t * 22) * 0.02 * g + Math.sin(this.t * 2.2) * 0.015 * (1 - g)));
    this.body.rotation = step * 0.035 * g;
    this.root.setDepth(this.root.y);
  }
}

/** Where each walking companion carries the light, relative to its feet (x is mirrored with facing). */
const LIGHT_AT: Record<Exclude<CompanionId, 'jugnu'>, [number, number]> = {
  unicorn: [21, -47], // horn tip
  pony: [16, -38], // star on the forelock
  elephant: [14, -36], // tilak on the forehead
};

/**
 * The player's companion and the carrier of the Light of Discovery.
 * Jugnu flies beside the player; the unicorn, pony and elephant trot along on the ground.
 */
export class Companion {
  root: Phaser.GameObjects.Container;
  /** World position of the light it carries, and of its head (for speech bubbles). */
  light = { x: 0, y: 0 };
  head = { x: 0, y: 0 };
  boost = 0;
  private glow: Phaser.GameObjects.Image;
  private spark: Phaser.GameObjects.Image;
  private wings: Phaser.GameObjects.Image[] = [];
  private body: Phaser.GameObjects.Image;
  private fly: boolean;
  private t = 0;

  constructor(private scene: Phaser.Scene, x: number, y: number, private kind: CompanionId) {
    this.fly = kind === 'jugnu';
    if (this.fly) {
      this.wings = [sprite(scene, 'wing', -8, -6), sprite(scene, 'wing', 4, -8)];
      this.body = sprite(scene, 'jugnu');
      this.root = scene.add.container(x, y - 84, [...this.wings, this.body]).setDepth(6000);
    } else {
      const p = prop(scene, kind, x, y, 62);
      this.root = p.root;
      this.body = p.img;
    }
    glow(this.body, 0xffd27a, this.fly ? 4 : 2.5);
    // Tap the companion to hear it.
    this.body.setInteractive().on('pointerdown', () => voice(kind));
    this.glow = sprite(scene, 'light', x, y).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffc860).setDepth(6000);
    this.spark = sprite(scene, 'dot', x, y).setBlendMode(Phaser.BlendModes.ADD).setDepth(6001);
    scene.add
      .particles(0, 0, 'dot', {
        lifespan: 900, frequency: 70, speed: { min: 4, max: 22 }, scale: { start: 0.34, end: 0 }, alpha: { start: 0.9, end: 0 }, blendMode: 'ADD',
      })
      .setDepth(5999)
      .startFollow(this.spark);
  }

  /** Radius of the light thrown on the dark forest. */
  get lightRadius() {
    return 205 + this.boost * 70 + Math.sin(this.t * 3) * 8;
  }

  /** Eases to a spot beside the player, on the side of the current objective, so it doubles as a guide. */
  follow(dt: number, px: number, py: number, side: number, strong: boolean) {
    this.t += dt;
    const tx = px + side * (this.fly ? 62 : 76), ty = this.fly ? py - 84 + Math.sin(this.t * 3) * 7 : py + 6;
    const far = Math.hypot(tx - this.root.x, ty - this.root.y);
    const k = Math.min(1, dt * (this.fly ? 4 : 5));
    this.root.x += (tx - this.root.x) * k;
    this.root.y += (ty - this.root.y) * k;

    if (this.fly) {
      this.root.setScale(side * 1.25, 1.25).setRotation(Math.sin(this.t * 2.4) * 0.08 * side);
      const flap = Math.sin(this.t * 46);
      this.wings[0].setScale(0.5, 0.5 * (0.45 + 0.55 * Math.abs(flap))).setRotation(-0.55 + flap * 0.25);
      this.wings[1].setScale(0.5, 0.5 * (0.45 + 0.55 * Math.abs(Math.cos(this.t * 46)))).setRotation(0.2 - flap * 0.2);
      this.light = { x: this.root.x - side * 19, y: this.root.y + 8 };
      this.head = { x: this.root.x, y: this.root.y - 34 };
    } else {
      const hop = far > 5 ? Math.abs(Math.sin(this.t * 13)) * 7 : 0;
      this.body.setScale(0.56 * side, 0.56 * (1 + Math.sin(this.t * 2.4) * 0.015)).setY(-hop);
      this.root.setDepth(this.root.y);
      const [lx, ly] = LIGHT_AT[this.kind as keyof typeof LIGHT_AT];
      this.light = { x: this.root.x + side * lx * 1.12, y: this.root.y + ly * 1.12 - hop };
      this.head = { x: this.root.x, y: this.root.y - 64 };
    }

    const pulse = Math.sin(this.t * (strong ? 9 : 3.2)) * (strong ? 0.22 : 0.08);
    this.glow.setPosition(this.light.x, this.light.y).setScale(0.42 + pulse + this.boost * 0.5).setAlpha(Math.min(1, 0.3 + this.boost * 0.4));
    this.spark.setPosition(this.light.x, this.light.y).setScale(1.1 + pulse * 3 + this.boost);
  }

  /** Light of Discovery flash, also used to celebrate. */
  burst() {
    this.boost = 2.4;
    this.scene.tweens.add({ targets: this, boost: 0, duration: 1300, ease: 'Cubic.easeOut' });
    const ring = sprite(this.scene, 'light', this.light.x, this.light.y).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffe6a0).setDepth(6001).setScale(0.2);
    this.scene.tweens.add({ targets: ring, scale: 3.2, alpha: 0, duration: 800, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
  }
}
