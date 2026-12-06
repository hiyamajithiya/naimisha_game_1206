import * as Phaser from 'phaser';
import { REFLECTION_CONFIG } from './puzzles/reflection';
import { openPuzzle, selectStone, shineLight, startDialogue, store } from '../state/store';
import { Jugnu, Player } from './actors';
import * as draw from './draw';
import { input } from './input';
import {
  BANYAN, DEER, GATHERING, INTERACT_RADIUS, MONKEY, OBSTACLES, PATHS, POND, POND_EDGE, RABBIT_AT_WELL,
  SPAWN, STONES_X, STONE_Y, VIEW, WELL, WORLD, inPond, rng,
} from './map';

type Target = { x: number; y: number; r: number; act: () => void; mark: boolean; markY: number };

export class ForestScene extends Phaser.Scene {
  private player!: Player;
  private jugnu!: Jugnu;
  private rabbit!: Phaser.GameObjects.Container;
  private marker!: Phaser.GameObjects.Graphics;
  private reflection!: Phaser.GameObjects.Graphics;
  private lotus!: Phaser.GameObjects.Graphics;
  private ring!: Phaser.GameObjects.Graphics;
  private wasOpen = false;
  private saved = { x: 0, y: 0 };
  private t = 0;

  constructor() {
    super('forest');
  }

  create() {
    this.bakeGround();

    for (const [i, o] of OBSTACLES.entries()) {
      const g = this.add.graphics();
      if (o.kind === 'tree') draw.paintTree(g, i);
      else draw.paintRock(g);
      this.add.container(o.x, o.y, [draw.shadow(this, o.kind === 'tree' ? 70 : 56), g]).setDepth(o.y);
    }
    const banyan = this.add.graphics(), well = this.add.graphics();
    draw.paintBanyan(banyan);
    draw.paintWell(well);
    this.add.container(BANYAN.x, BANYAN.y, [draw.shadow(this, 170), banyan]).setDepth(BANYAN.y);
    this.add.container(WELL.x, WELL.y, [draw.shadow(this, 110), well]).setDepth(WELL.y);

    this.npc(DEER.x, DEER.y, draw.paintDeer, 56);
    this.npc(MONKEY.x, MONKEY.y, draw.paintMonkey, 40);
    this.rabbit = this.npc(GATHERING.x, GATHERING.y, draw.paintRabbit, 34);

    for (const [i, x] of STONES_X.entries()) {
      const s = this.add.graphics().setPosition(x, STONE_Y).setDepth(2);
      draw.paintStone(s);
      this.add.zone(x, STONE_Y - 20, 78, 110).setInteractive().on('pointerdown', () => selectStone(i));
    }
    this.ring = this.add.graphics().lineStyle(4, 0xf5cf72).strokeEllipse(0, 0, 66, 36).setDepth(3).setVisible(false);
    this.lotus = this.add.graphics().setPosition(STONES_X[REFLECTION_CONFIG.markStone], STONE_Y + 74).setDepth(4).setVisible(false);
    draw.paintLotus(this.lotus);
    this.reflection = this.add.graphics().setDepth(5).setAlpha(0.45).setVisible(false);
    draw.paintPlayer(this.reflection);
    this.reflection.scaleY = -1;

    this.marker = this.add.graphics().setDepth(5500);
    draw.paintDiamond(this.marker);

    this.player = new Player(this, SPAWN.x, SPAWN.y);
    this.jugnu = new Jugnu(this, SPAWN.x + 60, SPAWN.y - 78);
    // Dusk tint over the world; Jugnu's additive glow sits above it, so the firefly really lights the way.
    this.add.rectangle(0, 0, VIEW.w, VIEW.h, 0x07151c, 0.3).setOrigin(0).setScrollFactor(0).setDepth(5000);

    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h).startFollow(this.player.root, true, 0.12, 0.12);
    // Smoke-test hook, only with ?debug in the URL: lets a browser script place the avatar.
    if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __player: this.player.root, __store: store });
  }

  private npc(x: number, y: number, paint: (g: Phaser.GameObjects.Graphics) => void, w: number) {
    const g = this.add.graphics();
    paint(g);
    this.tweens.add({ targets: g, y: -3, duration: 900 + w * 6, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return this.add.container(x, y, [draw.shadow(this, w), g]).setDepth(y);
  }

  /** Static ground is painted once into a texture so it costs one draw call per frame. */
  private bakeGround() {
    const g = this.make.graphics({}, false);
    const r = rng(5);
    g.fillStyle(0x2f6b4f).fillRect(0, 0, WORLD.w, WORLD.h);
    for (let i = 0; i < 70; i++) g.fillStyle(0x3f8a62, 0.35).fillEllipse(r() * WORLD.w, r() * WORLD.h, 80 + r() * 160, 30 + r() * 50);
    g.fillStyle(0x3f8a62, 0.8).fillEllipse(GATHERING.x, GATHERING.y - 40, 520, 300);
    for (const [a, b] of PATHS) {
      const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12);
      for (let i = 0; i <= n; i++)
        g.fillStyle(0xc9a46b).fillCircle(a.x + ((b.x - a.x) * i) / n + (r() - 0.5) * 8, a.y + ((b.y - a.y) * i) / n + (r() - 0.5) * 8, 24);
    }
    for (let i = 0; i < 120; i++) g.fillStyle(r() < 0.5 ? 0xfff3d6 : 0xf5cf72, 0.7).fillCircle(r() * WORLD.w, r() * WORLD.h, 1.8);
    for (let i = 0; i < 12; i++) g.fillStyle(0x245a41).fillEllipse(DEER.x - 90 + i * 9, DEER.y - 20 - (i % 3) * 8, 7, 44);
    g.fillStyle(0xc9a46b).fillEllipse(POND.x, POND.y, POND.rx * 2 + 26, POND.ry * 2 + 22);
    g.fillStyle(0x2e7c8c).fillEllipse(POND.x, POND.y, POND.rx * 2, POND.ry * 2);
    g.fillStyle(0x3a93a3).fillEllipse(POND.x - 20, POND.y + 12, 290, 130);
    g.lineStyle(2, 0x7fc4cf, 0.7);
    g.beginPath().arc(POND.x + 90, POND.y + 30, 34, 3.5, 5.6).strokePath();
    g.beginPath().arc(POND.x - 110, POND.y + 46, 26, 3.4, 5.4).strokePath();
    g.generateTexture('ground', WORLD.w, WORLD.h);
    g.destroy();
    this.add.image(0, 0, 'ground').setOrigin(0).setDepth(-1000);
  }

  private blocked = (x: number, y: number) => {
    if (x < 24 || x > WORLD.w - 24 || y < 70 || y > WORLD.h - 14) return true;
    if (inPond(x, y, 8)) return true;
    const hit = (cx: number, cy: number, r: number) => (x - cx) ** 2 + (y - cy) ** 2 < r * r;
    if (hit(WELL.x, WELL.y - 12, 52) || hit(BANYAN.x, BANYAN.y - 6, 40)) return true;
    if (hit(DEER.x, DEER.y, 30) || hit(MONKEY.x, MONKEY.y, 26) || hit(this.rabbit.x, this.rabbit.y, 24)) return true;
    return OBSTACLES.some((o) => hit(o.x, o.y - 6, o.r + 10));
  };

  update(_: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const s = store.get(), q = s.quest, pz = s.puzzle, p = this.player.root, cam = this.cameras.main;
    const paused = !!s.dialogue || pz.open || !!s.loreOpen;

    // Puzzle open/close: the avatar steps onto the stones and the camera centres on the pond.
    if (pz.open !== this.wasOpen) {
      this.wasOpen = pz.open;
      if (pz.open) {
        this.saved = { x: p.x, y: p.y };
        p.setPosition(STONES_X[pz.selectedStone], STONE_Y - 4);
        cam.stopFollow().pan(POND.x, POND.y - 30, 400, 'Sine.easeInOut');
      } else {
        p.setPosition(this.saved.x, this.saved.y);
        cam.startFollow(p, true, 0.12, 0.12);
      }
    }
    if (pz.lightUsed && !this.lotus.visible) {
      this.lotus.setVisible(true).setAlpha(0);
      this.tweens.add({ targets: this.lotus, alpha: 1, duration: 600 });
      this.tweens.add({ targets: this.lotus, scale: 1.12, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.jugnu.burst();
    }
    if (pz.solved && !this.data.get('cheered')) {
      this.data.set('cheered', true);
      this.jugnu.burst();
    }

    if (pz.open) {
      const tx = STONES_X[pz.selectedStone];
      if (Math.abs(tx - p.x) > 1) this.player.dir = tx > p.x ? 1 : -1;
      const moving = Math.abs(tx - p.x) > 2;
      p.x += (tx - p.x) * Math.min(1, dt * 10);
      this.player.animate(dt, moving);
      this.ring.setPosition(tx, STONE_Y);
    } else if (paused) this.player.animate(dt, false);
    else this.player.move(dt, this.blocked);

    // The reflection is the avatar flipped top-to-bottom, directly below it. It moves because the player moves.
    this.reflection.setVisible(pz.open).setPosition(p.x + Math.sin(this.t * 3) * 1.5, STONE_Y + 8);
    this.reflection.scaleX = this.player.dir;
    this.ring.setVisible(pz.open);

    const atWell = q === 'PLAN' || q === 'RESOLUTION' || q === 'COMPLETE';
    const rp = atWell ? RABBIT_AT_WELL : GATHERING;
    if (this.rabbit.x !== rp.x) this.rabbit.setPosition(rp.x, rp.y).setDepth(rp.y);

    const inZone = Math.hypot(p.x - POND.x, p.y - POND.y) < POND.zone;
    if (q === 'REFLECTION' && inZone && !s.pondIntroSeen && !paused) {
      store.set({ pondIntroSeen: true });
      startDialogue('pondIntro');
    }

    const targets: Target[] = [];
    const R = INTERACT_RADIUS;
    if (atWell) targets.push({ ...rp, r: R, act: () => startDialogue('well'), mark: q === 'PLAN', markY: 80 });
    else targets.push({ ...rp, r: R, act: () => startDialogue('rabbit1'), mark: q === 'ARRIVAL', markY: 80 });
    if (q !== 'ARRIVAL') {
      targets.push({ ...DEER, r: R, act: () => startDialogue('deer'), mark: q === 'INVESTIGATE' && !s.talked.deer, markY: 96 });
      targets.push({ ...MONKEY, r: R, act: () => startDialogue('monkey'), mark: q === 'INVESTIGATE' && !s.talked.monkey, markY: 76 });
    }
    if (q === 'REFLECTION' && !pz.solved)
      targets.push({ x: POND.x, y: POND.y, r: POND.zone, act: openPuzzle, mark: true, markY: POND.y - POND_EDGE.y + 30 });
    const near = targets.filter((t) => Math.hypot(p.x - t.x, p.y - t.y) < t.r).sort((a, b) => Number(b.mark) - Number(a.mark))[0];
    const goal = targets.find((t) => t.mark);

    this.marker.setVisible(!!goal && !pz.open);
    if (goal) this.marker.setPosition(goal.x, goal.y - goal.markY + Math.sin(this.t * 5) * 5);

    const can = !!near && !paused && q !== 'RESOLUTION';
    if (can !== s.canInteract) store.set({ canInteract: can });

    if (input.interactPressed) {
      input.interactPressed = false;
      if (can) near.act();
    }
    if (input.lightPressed) {
      input.lightPressed = false;
      if (!paused) {
        shineLight(inZone);
        this.jugnu.burst();
      }
    }

    const side = goal && !pz.open ? (goal.x >= p.x ? 1 : -1) : 1;
    this.jugnu.follow(dt, p.x, p.y, side, q === 'REFLECTION' && inZone);
  }
}
