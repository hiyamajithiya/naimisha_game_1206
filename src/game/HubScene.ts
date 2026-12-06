import * as Phaser from 'phaser';
import { enterForest, shineLight, store } from '../state/store';
import { Jugnu, Player } from './actors';
import { paintBanyan, paintPortal, paintPortalGlow, paintTree, shadow } from './draw';
import { input } from './input';
import { HUB, VIEW, rng } from './map';

export class HubScene extends Phaser.Scene {
  private player!: Player;
  private jugnu!: Jugnu;
  private entered = false;

  constructor() {
    super('hub');
  }

  create() {
    const g = this.add.graphics().setDepth(-1000);
    g.fillStyle(0x10291f).fillRect(0, 0, VIEW.w, VIEW.h);
    const r = rng(3);
    for (let i = 0; i < 60; i++) g.fillStyle(0xf5cf72, 0.25 + r() * 0.5).fillCircle(r() * VIEW.w, r() * 190, 0.8 + r() * 1.6);
    g.fillStyle(0x2f6b4f).fillEllipse(VIEW.w / 2, 430, 1300, 420);
    g.fillStyle(0x3f8a62, 0.5).fillEllipse(430, 420, 620, 150);
    for (let x = 230; x <= 740; x += 15) g.fillStyle(0xc9a46b).fillCircle(x, 392 - Math.sin((x - 230) / 160) * 26, 22);

    for (const [x, y, v] of [[70, 300, 0], [900, 470, 1], [600, 250, 1], [880, 250, 0]] as const) {
      const t = this.add.graphics();
      paintTree(t, v);
      this.add.container(x, y, [shadow(this, 70), t]).setDepth(y);
    }
    const b = this.add.graphics();
    paintBanyan(b);
    this.add.container(360, 270, [shadow(this, 150), b]).setDepth(270);

    const arch = this.add.graphics(), glow = this.add.graphics().setPosition(0, -86);
    paintPortal(arch);
    paintPortalGlow(glow);
    this.tweens.add({ targets: glow, angle: 360, duration: 9000, repeat: -1 });
    this.tweens.add({ targets: glow, scale: 1.15, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.add.container(HUB.portal.x, HUB.portal.y, [shadow(this, 130), arch, glow]).setDepth(HUB.portal.y - 10);

    this.player = new Player(this, HUB.spawn.x, HUB.spawn.y);
    this.jugnu = new Jugnu(this, HUB.spawn.x + 60, HUB.spawn.y - 78);
    this.add.rectangle(0, 0, VIEW.w, VIEW.h, 0x07151c, 0.3).setOrigin(0).setDepth(5000);
  }

  update(_: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000;
    const s = store.get();
    const paused = !!s.dialogue || !!s.loreOpen;
    const p = this.player.root;
    if (paused) this.player.animate(dt, false);
    else this.player.move(dt, (x, y) => x < 24 || x > VIEW.w - 24 || y < 235 || y > VIEW.h - 14);
    this.jugnu.follow(dt, p.x, p.y, HUB.portal.x >= p.x ? 1 : -1, false);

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
      enterForest();
    }
  }
}
