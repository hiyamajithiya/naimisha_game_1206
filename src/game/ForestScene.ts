import * as Phaser from 'phaser';
import { REFLECTION_CONFIG } from './puzzles/reflection';
import { DIALOGUES } from '../content/dialogues';
import { openPuzzle, selectStone, shineLight, startDialogue, store } from '../state/store';
import { Companion, Player } from './actors';
import { setWater, voice } from './audio';
import { input } from './input';
import {
  BANYAN, BIG_TREE, DEER, GATHERING, INTERACT_RADIUS, LAMPS, LAMP_RADIUS, LION, MONKEY, OBSTACLES, POND, POND_EDGE,
  RABBIT_AT_WELL, SPAWN, STONES_X, STONE_Y, VIEW, WELL, WORLD, inPond,
} from './map';
import { Dusk, anchorOnStage, atmosphere, glow, prop, sprite } from './sprites';

type Actor = { root: Phaser.GameObjects.Container; img: Phaser.GameObjects.Image; scale: number };
type Target = { x: number; y: number; r: number; act: () => void; mark: boolean; markY: number };

export class ForestScene extends Phaser.Scene {
  private player!: Player;
  private jugnu!: Companion;
  private dusk!: Dusk;
  private rabbit!: Phaser.GameObjects.Container;
  private cast: Record<string, Actor> = {};
  private rabbitStill = true;
  private cine = false;
  private zoomed = false;
  private marker!: Phaser.GameObjects.Image;
  private reflection!: Phaser.GameObjects.Image;
  private lotus!: Phaser.GameObjects.Image;
  private ring!: Phaser.GameObjects.Graphics;
  private flames: Phaser.GameObjects.Image[] = [];
  private trees: { x: number; y: number; img: Phaser.GameObjects.Image }[] = [];
  private wasOpen = false;
  private cheered = false;
  private roared = false;
  private saved = { x: 0, y: 0 };
  private t = 0;

  constructor() {
    super('forest');
  }

  create() {
    sprite(this, 'ground').setDepth(-1000);

    for (const [i, o] of OBSTACLES.entries()) {
      if (o.kind === 'rock') {
        prop(this, 'rock', o.x, o.y, 70);
        continue;
      }
      const scale = 0.36 + (i % 4) * 0.035;
      const { img } = prop(this, `tree${i % 3}`, o.x, o.y, 250 * scale);
      this.trees.push({ x: o.x, y: o.y, img: img.setScale(scale) });
    }
    prop(this, 'banyan', BANYAN.x, BANYAN.y, 250).img.setScale(0.56);
    prop(this, 'well', WELL.x, WELL.y, 130).img.setScale(0.6);
    // Monkey's big tree: the landmark the hint talks about
    const big = prop(this, 'tree1', BIG_TREE.x, BIG_TREE.y, 190);
    big.root.setDepth(BIG_TREE.y - 40);
    this.trees.push({ x: BIG_TREE.x, y: BIG_TREE.y, img: big.img.setScale(0.72) });
    // The lion's den: he sits on his rocks and watches. He cannot be reached or touched.
    for (const [dx, dy] of [[-96, 14], [92, 20], [-40, 44], [44, 48]]) prop(this, 'rock', LION.x + dx, LION.y + dy, 80).img.setScale(0.62);
    this.npc('lion', LION.x, LION.y, 130, 0.62);
    for (const l of LAMPS) {
      prop(this, 'diya', l.x, l.y, 40);
      const f = glow(sprite(this, 'flame', l.x, l.y - 12).setDepth(l.y + 1).setVisible(false), 0xffb347, 5);
      this.tweens.add({ targets: f, scaleY: 0.58, angle: 4, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.flames.push(f);
    }

    this.npc('deer', DEER.x, DEER.y, 70);
    this.npc('monkey', MONKEY.x, MONKEY.y, 50);
    this.rabbit = this.npc('rabbit', GATHERING.x, GATHERING.y, 42);

    for (const [i, x] of STONES_X.entries()) {
      sprite(this, 'stone', x, STONE_Y).setDepth(2);
      this.add.zone(x, STONE_Y - 20, 78, 110).setInteractive().on('pointerdown', () => selectStone(i));
    }
    // moonlight glints drifting on the water
    for (let i = 0; i < 9; i++) {
      const g = sprite(this, 'dot', POND.x - 150 + i * 38, POND.y + 20 + ((i * 37) % 60)).setBlendMode(Phaser.BlendModes.ADD).setScale(1.6, 0.25).setAlpha(0).setDepth(1);
      this.tweens.add({ targets: g, alpha: 0.7, x: g.x + 18, duration: 1500 + i * 210, yoyo: true, repeat: -1, delay: i * 260, ease: 'Sine.easeInOut' });
    }
    this.ring = this.add.graphics().lineStyle(4, 0xf5cf72).strokeEllipse(0, 0, 80, 36).setDepth(3).setVisible(false);
    this.lotus = glow(sprite(this, 'lotus', STONES_X[REFLECTION_CONFIG.markStone], STONE_Y + 78).setDepth(4).setVisible(false), 0xffe08a, 2.5);
    this.reflection = sprite(this, store.get().avatar === 'girl' ? 'girl' : 'player').setDepth(5).setAlpha(0.5).setTint(0xa8dfe6).setVisible(false);
    this.marker = glow(sprite(this, 'marker').setDepth(6600), 0xffd27a, 4);

    const { avatar, companion } = store.get();
    this.player = new Player(this, SPAWN.x, SPAWN.y, avatar);
    this.jugnu = new Companion(this, SPAWN.x + 60, SPAWN.y, companion);
    this.dusk = new Dusk(this, 0.66);
    atmosphere(this, WORLD.w, WORLD.h);

    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h).startFollow(this.player.root, false, 0.1, 0.1);
    // Smoke-test hook, only with ?debug in the URL: lets a browser script place the avatar.
    if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __player: this.player.root });
  }

  private npc(key: string, x: number, y: number, shadowW: number, scale = 0.5) {
    const { root, img } = prop(this, key, x, y, shadowW);
    img.setScale(scale);
    glow(img, key === 'lion' ? 0xffa64d : 0xbfe6ff, key === 'lion' ? 2.5 : 1.2);
    // Tap an animal to hear its call.
    img.setInteractive().on('pointerdown', () => voice(key));
    // breathing idle: stretch from the feet
    this.tweens.add({ targets: img, scaleY: scale * 1.04, duration: 1000 + shadowW * 8, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.cast[key] = { root, img, scale };
    return root;
  }

  /** Animals are alive: they turn to face the player, bounce while they speak and perk up when the player comes close. */
  private react(key: string, speaking: boolean, moving = false) {
    const a = this.cast[key], p = this.player.root;
    const near = Math.hypot(p.x - a.root.x, p.y - a.root.y) < 230;
    if (!moving) a.img.scaleX = a.scale * (p.x >= a.root.x ? 1 : -1);
    a.img.y = speaking ? -Math.abs(Math.sin(this.t * 9)) * 8 : moving ? -Math.abs(Math.sin(this.t * 11)) * 12 : near ? -Math.abs(Math.sin(this.t * 4.5)) * 3 : 0;
    a.img.rotation = speaking ? Math.sin(this.t * 9) * 0.04 : 0;
  }

  /** Cut-scene: the camera sweeps to the den, the lion rears and roars, the ground shakes, then the camera returns. */
  private lionReveal() {
    const cam = this.cameras.main, p = this.player.root, lion = this.cast.lion;
    this.cine = true;
    cam.stopFollow().pan(lion.root.x, LION.y - 50, 800, 'Sine.easeInOut').zoomTo(1.4, 800, 'Sine.easeInOut');
    this.time.delayedCall(850, () => {
      voice('lion');
      cam.shake(900, 0.009);
      this.tweens.add({ targets: lion.img, y: -26, duration: 220, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
    });
    this.time.delayedCall(1900, () => cam.pan(p.x, p.y, 500, 'Sine.easeInOut').zoomTo(1, 500, 'Sine.easeInOut'));
    this.time.delayedCall(2420, () => {
      cam.startFollow(p, false, 0.1, 0.1);
      this.cine = false;
    });
  }

  /** Hard edge of the world only. Everything round is handled by `resolve`, which slides the player past it. */
  private blocked = (x: number, y: number) => x < 24 || x > WORLD.w - 24 || y < 70 || y > WORLD.h - 14 || inPond(x, y, 4);

  /** Things the player cannot walk through, as circles at the feet. */
  private solids = [
    { x: WELL.x, y: WELL.y - 12, r: 52 }, { x: BANYAN.x, y: BANYAN.y - 6, r: 46 }, { x: BIG_TREE.x, y: BIG_TREE.y - 6, r: 30 },
    { x: LION.x, y: LION.y + 10, r: 135 }, { x: DEER.x, y: DEER.y, r: 30 }, { x: MONKEY.x, y: MONKEY.y, r: 26 },
    ...OBSTACLES.map((o) => ({ x: o.x, y: o.y - 6, r: o.r + 4 })),
  ];

  /** Pushes a position out of any obstacle along the shortest way, so the player glides round trees, rocks and the pond. */
  private resolve = (x: number, y: number) => {
    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.solids) {
        const dx = x - c.x, dy = y - c.y;
        if (Math.abs(dx) >= c.r || Math.abs(dy) >= c.r) continue;
        const d = Math.hypot(dx, dy);
        if (d < c.r) {
          const k = d < 0.01 ? 0 : c.r / d;
          x = d < 0.01 ? c.x + c.r : c.x + dx * k;
          y = c.y + dy * k;
        }
      }
      if (this.rabbitStill) {
        const dx = x - this.rabbit.x, dy = y - this.rabbit.y, d = Math.hypot(dx, dy);
        if (d < 24 && d > 0.01) {
          x = this.rabbit.x + (dx / d) * 24;
          y = this.rabbit.y + (dy / d) * 24;
        }
      }
      // the pond is an ellipse: push out along its own radius
      const u = (x - POND.x) / (POND.rx + 10), v = (y - POND.y) / (POND.ry + 10), n = Math.hypot(u, v);
      if (n < 1 && n > 0.001) {
        x = POND.x + (u / n) * (POND.rx + 10);
        y = POND.y + (v / n) * (POND.ry + 10);
      }
    }
    return { x, y };
  };

  update(_: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const s = store.get(), q = s.quest, pz = s.puzzle, p = this.player.root, cam = this.cameras.main;
    const paused = !!s.dialogue || pz.open || !!s.loreOpen || this.cine;
    const speaker = s.dialogue && DIALOGUES[s.dialogue.id].speaker;

    // Conversations get a slow push-in, like a close-up.
    if (!this.cine && !pz.open && !!s.dialogue !== this.zoomed) {
      this.zoomed = !!s.dialogue;
      cam.zoomTo(this.zoomed ? 1.14 : 1, 450, 'Sine.easeInOut', true);
    }

    // Puzzle open/close: the avatar steps onto the stones and the camera centres on the pond.
    if (pz.open !== this.wasOpen) {
      this.wasOpen = pz.open;
      if (pz.open) {
        this.saved = { x: p.x, y: p.y };
        p.setPosition(STONES_X[pz.selectedStone], STONE_Y - 4);
        cam.stopFollow().pan(POND.x, POND.y - 30, 400, 'Sine.easeInOut');
      } else {
        p.setPosition(this.saved.x, this.saved.y);
        cam.startFollow(p, false, 0.1, 0.1);
      }
    }
    if (pz.lightUsed && !this.lotus.visible) {
      this.lotus.setVisible(true).setAlpha(0);
      this.tweens.add({ targets: this.lotus, alpha: 1, duration: 600 });
      this.tweens.add({ targets: this.lotus, scale: 0.58, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.jugnu.burst();
    }
    if (pz.solved && !this.cheered) {
      this.cheered = true;
      this.jugnu.burst();
    }

    if (pz.open) {
      const tx = STONES_X[pz.selectedStone];
      if (Math.abs(tx - p.x) > 1) this.player.dir = tx > p.x ? 1 : -1;
      const moving = Math.abs(tx - p.x) > 2;
      p.x += (tx - p.x) * Math.min(1, dt * 10);
      this.player.animate(dt, moving);
      this.ring.setPosition(tx, STONE_Y);
    } else if (paused) this.player.halt(dt);
    else this.player.move(dt, this.blocked, this.resolve);

    // The reflection is the avatar flipped top-to-bottom, directly below it. It moves because the player moves.
    this.reflection
      .setVisible(pz.open)
      .setPosition(p.x + Math.sin(this.t * 3) * 1.5, STONE_Y + 10)
      .setScale(0.5 * this.player.dir, -0.5 * (1 + Math.sin(this.t * 4) * 0.02));
    this.ring.setVisible(pz.open);

    // A canopy between the camera and the avatar fades so the player is never hidden.
    for (const tr of this.trees) {
      const hides = tr.y > p.y && tr.y - p.y < 230 && Math.abs(tr.x - p.x) < 80;
      tr.img.alpha += ((hides ? 0.35 : 1) - tr.img.alpha) * Math.min(1, dt * 8);
    }

    const atWell = q === 'PLAN' || q === 'RESOLUTION' || q === 'COMPLETE';
    // Rabbit walks with the player to the pond, then runs ahead to the well. He never teleports.
    const follow = q === 'REFLECTION';
    const rp = follow ? { x: p.x - this.player.dir * 62, y: p.y + 16 } : atWell ? RABBIT_AT_WELL : GATHERING;
    const rd = Math.hypot(rp.x - this.rabbit.x, rp.y - this.rabbit.y);
    const hopping = rd > 8 && !pz.open && !s.dialogue;
    if (hopping) {
      const step = Math.min(rd, (follow ? Math.min(420, Math.max(150, rd * 3)) : 300) * dt);
      this.cast.rabbit.img.scaleX = 0.5 * (rp.x >= this.rabbit.x ? 1 : -1);
      this.rabbit.x += ((rp.x - this.rabbit.x) / rd) * step;
      this.rabbit.y += ((rp.y - this.rabbit.y) / rd) * step;
      this.rabbit.setDepth(this.rabbit.y);
    }
    this.rabbitStill = !follow && !hopping;
    this.react('rabbit', speaker === 'rabbit', hopping);
    this.react('deer', speaker === 'deer');
    this.react('monkey', speaker === 'monkey');
    // The lion prowls along his rocks and glares at anyone who comes near.
    const lion = this.cast.lion, lionNear = Math.hypot(p.x - LION.x, p.y - LION.y) < 340;
    if (!this.cine) lion.root.x = LION.x + Math.sin(this.t * 0.45) * 44;
    lion.img.scaleX = lion.scale * ((lionNear ? p.x >= lion.root.x : Math.cos(this.t * 0.45) > 0) ? 1 : -1);
    if (!this.cine) lion.img.y = -Math.abs(Math.sin(this.t * (lionNear ? 5 : 2.4))) * (lionNear ? 5 : 2);

    const inZone = Math.hypot(p.x - POND.x, p.y - POND.y) < POND.zone;
    setWater(1 - (Math.hypot(p.x - POND.x, p.y - POND.y) - 200) / 700);
    if (q === 'REFLECTION' && inZone && !s.pondIntroSeen && !paused) {
      store.set({ pondIntroSeen: true });
      startDialogue('pondIntro');
    }

    // First time the player comes close to the den, the lion roars and the ground trembles.
    if (!this.roared && !paused && Math.hypot(p.x - LION.x, p.y - LION.y) < 310) {
      this.roared = true;
      this.lionReveal();
    }

    const seen = (a: { x: number; y: number }) => Math.hypot(p.x - a.x, p.y - a.y) < 330;
    const targets: Target[] = [];
    const R = INTERACT_RADIUS;
    const rab = { x: this.rabbit.x, y: this.rabbit.y };
    if (atWell) targets.push({ ...RABBIT_AT_WELL, r: R, act: () => startDialogue('well'), mark: q === 'PLAN', markY: 66 });
    else if (!follow) targets.push({ ...rab, r: R, act: () => startDialogue('rabbit1'), mark: q === 'ARRIVAL', markY: 66 });
    if (q !== 'ARRIVAL') {
      targets.push({ ...DEER, r: R, act: () => startDialogue('deer'), mark: q === 'INVESTIGATE' && !s.talked.deer && seen(DEER), markY: 78 });
      targets.push({ ...MONKEY, r: R, act: () => startDialogue('monkey'), mark: q === 'INVESTIGATE' && !s.talked.monkey && seen(MONKEY), markY: 64 });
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
        const lamp = LAMPS.find((l) => !s.loreFound.includes(l.id) && Math.hypot(p.x - l.x, p.y - l.y) < LAMP_RADIUS);
        shineLight(inZone, lamp?.id);
        this.jugnu.burst();
      }
    }
    LAMPS.forEach((l, i) => this.flames[i].setVisible(s.loreFound.includes(l.id)));

    if (s.dialogue) {
      const who = DIALOGUES[s.dialogue.id].speaker;
      const at = who === 'jugnu' ? { x: this.jugnu.head.x, y: this.jugnu.head.y + 64 } : who === 'deer' ? DEER : who === 'monkey' ? MONKEY : this.rabbit;
      // world to view, including the close-up zoom
      anchorOnStage(this, 0.5 + ((at.x - cam.midPoint.x) * cam.zoom) / VIEW.w, 0.5 + ((at.y - 64 - cam.midPoint.y) * cam.zoom) / VIEW.h);
    }

    const side = goal && !pz.open ? (goal.x >= p.x ? 1 : -1) : 1;
    this.jugnu.follow(dt, p.x, p.y, side, q === 'REFLECTION' && inZone);

    // Lighting pass: Jugnu is the main light; the goal and the revealed lotus glow faintly.
    this.dusk.begin();
    this.dusk.light(this.jugnu.light.x, this.jugnu.light.y, this.jugnu.lightRadius);
    this.dusk.light(p.x, p.y - 40, 125, 0.55);
    if (goal && !pz.open) this.dusk.light(goal.x, goal.y - 30, 120, 0.5);
    if (pz.open) this.dusk.light(POND.x, POND.y - 40, 330, pz.lightUsed ? 0.75 : 0.3);
    if (this.lotus.visible) this.dusk.light(this.lotus.x, this.lotus.y, 110, 0.8);
    this.dusk.light(LION.x, LION.y - 40, 190, 0.6);
    for (const l of LAMPS) if (s.loreFound.includes(l.id)) this.dusk.light(l.x, l.y - 10, 150 + Math.sin(this.t * 9 + l.x) * 6, 0.85);
  }
}
