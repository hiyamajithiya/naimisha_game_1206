import * as Phaser from 'phaser';
import { REFLECTION_CONFIG } from './puzzles/reflection';
import { DIALOGUES } from '../content/dialogues';
import { openPuzzle, selectStone, setAnchor, shineLight, startDialogue, store } from '../state/store';
import { Companion, Player } from './actors';
import { voice } from './audio';
import { input } from './input';
import {
  BANYAN, BIG_TREE, DEER, GATHERING, INTERACT_RADIUS, LAMPS, LAMP_RADIUS, LION, MONKEY, OBSTACLES, POND, POND_EDGE,
  RABBIT_AT_WELL, SPAWN, STONES_X, STONE_Y, VIEW, WELL, WORLD, inPond,
} from './map';
import { Dusk, atmosphere, glow, prop, sprite } from './sprites';

type Target = { x: number; y: number; r: number; act: () => void; mark: boolean; markY: number };

export class ForestScene extends Phaser.Scene {
  private player!: Player;
  private jugnu!: Companion;
  private dusk!: Dusk;
  private rabbit!: Phaser.GameObjects.Container;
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

    this.cameras.main.setBounds(0, 0, WORLD.w, WORLD.h).startFollow(this.player.root, true, 0.12, 0.12);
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
    return root;
  }

  private blocked = (x: number, y: number) => {
    if (x < 24 || x > WORLD.w - 24 || y < 70 || y > WORLD.h - 14) return true;
    if (inPond(x, y, 8)) return true;
    const hit = (cx: number, cy: number, r: number) => (x - cx) ** 2 + (y - cy) ** 2 < r * r;
    if (hit(WELL.x, WELL.y - 12, 52) || hit(BANYAN.x, BANYAN.y - 6, 46) || hit(BIG_TREE.x, BIG_TREE.y - 6, 30)) return true;
    if (hit(LION.x, LION.y + 10, 135)) return true;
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
    } else if (paused) this.player.animate(dt, false);
    else this.player.move(dt, this.blocked);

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
    const rp = atWell ? RABBIT_AT_WELL : GATHERING;
    if (this.rabbit.x !== rp.x) this.rabbit.setPosition(rp.x, rp.y).setDepth(rp.y);

    const inZone = Math.hypot(p.x - POND.x, p.y - POND.y) < POND.zone;
    if (q === 'REFLECTION' && inZone && !s.pondIntroSeen && !paused) {
      store.set({ pondIntroSeen: true });
      startDialogue('pondIntro');
    }

    // First time the player comes close to the den, the lion roars and the ground trembles.
    if (!this.roared && Math.hypot(p.x - LION.x, p.y - LION.y) < 300) {
      this.roared = true;
      voice('lion');
      cam.shake(450, 0.006);
    }

    const seen = (a: { x: number; y: number }) => Math.hypot(p.x - a.x, p.y - a.y) < 330;
    const targets: Target[] = [];
    const R = INTERACT_RADIUS;
    if (atWell) targets.push({ ...rp, r: R, act: () => startDialogue('well'), mark: q === 'PLAN', markY: 66 });
    else targets.push({ ...rp, r: R, act: () => startDialogue('rabbit1'), mark: q === 'ARRIVAL', markY: 66 });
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
      setAnchor((at.x - cam.scrollX) / VIEW.w, (at.y - 64 - cam.scrollY) / VIEW.h);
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
