import * as Phaser from 'phaser';
import { enterForest, shineLight, store } from '../state/store';
import { Companion, Player } from './actors';
import { input } from './input';
import { HUB, VIEW } from './map';
import { Dusk, anchorOnStage, atmosphere, glow, prop, sprite } from './sprites';

export class HubScene extends Phaser.Scene {
  private player!: Player;
  private jugnu!: Companion;
  private dusk!: Dusk;
  private entered = false;
  private t = 0;

  constructor() {
    super('hub');
  }

  create() {
    sprite(this, 'hubbg').setDepth(-1000);
    for (const [x, y, v, s] of [[70, 310, 0, 0.44], [905, 500, 1, 0.5], [610, 262, 2, 0.34], [890, 268, 0, 0.36]] as const)
      prop(this, `tree${v}`, x, y, 120 * s * 2).img.setScale(s);
    prop(this, 'banyan', 350, 300, 230).img.setScale(0.5);

    const portal = prop(this, 'portal', HUB.portal.x, HUB.portal.y, 170);
    glow(portal.img.setScale(0.44), 0x7fe0ff, 3);
    portal.root.setDepth(HUB.portal.y - 12);
    const swirl = sprite(this, 'swirl', 0, -82).setBlendMode(Phaser.BlendModes.ADD).setScale(0.36);
    portal.root.add(swirl);
    this.tweens.add({ targets: swirl, angle: 360, duration: 9000, repeat: -1 });
    this.tweens.add({ targets: swirl, scale: 0.43, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const { avatar, companion } = store.get();
    this.player = new Player(this, HUB.spawn.x, HUB.spawn.y, avatar);
    this.jugnu = new Companion(this, HUB.spawn.x + 60, HUB.spawn.y, companion);
    this.dusk = new Dusk(this, 0.5);
    atmosphere(this, VIEW.w, VIEW.h);
  }

  update(_: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const s = store.get();
    const paused = !!s.dialogue || !!s.loreOpen;
    const p = this.player.root;
    if (paused) this.player.halt(dt);
    else this.player.move(dt, (x, y) => x < 24 || x > VIEW.w - 24 || y < 270 || y > VIEW.h - 14);
    this.jugnu.follow(dt, p.x, p.y, HUB.portal.x >= p.x ? 1 : -1, false);

    if (s.dialogue) anchorOnStage(this, this.jugnu.head.x / VIEW.w, this.jugnu.head.y / VIEW.h);

    this.dusk.begin();
    this.dusk.light(this.jugnu.light.x, this.jugnu.light.y, this.jugnu.lightRadius);
    this.dusk.light(p.x, p.y - 40, 120, 0.5);
    this.dusk.light(HUB.portal.x, HUB.portal.y - 80, 190 + Math.sin(this.t * 2) * 12, 0.9);
    this.dusk.light(170, 86, 150, 0.7);

    input.interactPressed = false;
    if (input.lightPressed) {
      input.lightPressed = false;
      if (!paused) {
        shineLight(false);
        this.jugnu.burst();
      }
    }
    if (!this.entered && Math.hypot(p.x - HUB.portal.x, p.y - HUB.portal.y) < 46) {
      this.entered = true;
      // Sweep into the portal, fade, then cut to the forest.
      const cam = this.cameras.main;
      cam.pan(HUB.portal.x, HUB.portal.y - 70, 650, 'Sine.easeIn').zoomTo(2.2, 650, 'Sine.easeIn').fadeOut(650, 8, 20, 16);
      this.time.delayedCall(680, enterForest);
    }
  }
}
