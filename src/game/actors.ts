import * as Phaser from 'phaser';
import { paintJugnu, paintJugnuGlow, paintPlayer, shadow } from './draw';
import { getMove } from './input';

const SPEED = 220;

export class Player {
  root: Phaser.GameObjects.Container;
  body: Phaser.GameObjects.Graphics;
  dir = 1;
  private t = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.body = scene.add.graphics();
    paintPlayer(this.body);
    this.root = scene.add.container(x, y, [shadow(scene, 34), this.body]);
  }

  /** Flat collision at the feet; each axis is tried separately so the player slides along obstacles. */
  move(dt: number, blocked: (x: number, y: number) => boolean) {
    const m = getMove();
    const nx = this.root.x + m.x * SPEED * dt, ny = this.root.y + m.y * SPEED * dt;
    if (!blocked(nx, this.root.y)) this.root.x = nx;
    if (!blocked(this.root.x, ny)) this.root.y = ny;
    if (m.x) this.dir = m.x > 0 ? 1 : -1;
    this.animate(dt, m.x !== 0 || m.y !== 0);
  }

  animate(dt: number, moving: boolean) {
    this.t += dt;
    this.body.y = moving ? -Math.abs(Math.sin(this.t * 12)) * 4 : Math.sin(this.t * 2) * 1.2;
    this.body.scaleX = this.dir;
    this.root.setDepth(this.root.y);
  }
}

export class Jugnu {
  root: Phaser.GameObjects.Container;
  private glow: Phaser.GameObjects.Graphics;
  private body: Phaser.GameObjects.Graphics;
  private t = 0;
  boost = 0;

  constructor(private scene: Phaser.Scene, x: number, y: number) {
    this.glow = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    paintJugnuGlow(this.glow);
    this.body = scene.add.graphics();
    paintJugnu(this.body);
    this.root = scene.add.container(x, y, [this.glow, this.body]).setDepth(6000);
  }

  /** Eases to a spot beside the player, on the side of the current objective, so it doubles as a guide. */
  follow(dt: number, px: number, py: number, side: number, strong: boolean) {
    this.t += dt;
    const tx = px + side * 60, ty = py - 78 + Math.sin(this.t * 3) * 6;
    const k = Math.min(1, dt * 4);
    this.root.x += (tx - this.root.x) * k;
    this.root.y += (ty - this.root.y) * k;
    this.body.scaleX = side;
    this.glow.setScale(1 + Math.sin(this.t * (strong ? 8 : 3)) * (strong ? 0.35 : 0.14) + this.boost);
    this.glow.setAlpha(Math.min(1, 0.85 + this.boost));
  }

  /** Light of Discovery flash, also used to celebrate. */
  burst() {
    this.boost = 4.5;
    this.scene.tweens.add({ targets: this, boost: 0, duration: 1100, ease: 'Cubic.easeOut' });
  }
}
