import * as Phaser from 'phaser';

type G = Phaser.GameObjects.Graphics;
const GOLD = 0xf5cf72, CREAM = 0xfff3d6, INK = 0x1e2a26;

/** All art is original and painted in code. Every painter draws around a feet-at-origin point. */

export function shadow(scene: Phaser.Scene, w: number) {
  return scene.add.graphics().fillStyle(0x000000, 0.25).fillEllipse(0, 0, w, w * 0.34);
}

export function paintPlayer(g: G) {
  g.fillStyle(0x3b2a20).fillRoundedRect(-10, -13, 8, 13, 3).fillRoundedRect(2, -13, 8, 13, 3);
  g.fillStyle(0xd9713c).fillRoundedRect(-14, -45, 28, 36, 10);
  g.lineStyle(2, 0x8a3f1c).strokeRoundedRect(-14, -45, 28, 36, 10);
  g.fillStyle(GOLD);
  for (let x = -9; x <= 9; x += 6) g.fillCircle(x, -14, 1.6);
  g.lineStyle(3, 0x5a3a22).lineBetween(-11, -41, 10, -20);
  g.fillStyle(0x7a4f2c).fillRoundedRect(5, -24, 13, 11, 3);
  g.fillStyle(0xc98e5e).fillCircle(0, -54, 12);
  g.fillStyle(0x1e1a18).slice(0, -56, 12.5, Math.PI, Math.PI * 2, false).fillPath();
  g.fillCircle(3, -52, 1.7).fillCircle(8, -52, 1.7);
}

export function paintRabbit(g: G) {
  g.lineStyle(2, 0x9c8a66);
  g.fillStyle(0xf3e6c8).fillEllipse(-2, -57, 8, 24).fillEllipse(7, -56, 8, 24);
  g.strokeEllipse(-2, -57, 8, 24).strokeEllipse(7, -56, 8, 24);
  g.fillStyle(0xe8a0a8).fillEllipse(-2, -56, 3.5, 15).fillEllipse(7, -55, 3.5, 15);
  g.fillStyle(0xffffff).fillCircle(-14, -9, 5);
  g.fillStyle(0xf3e6c8).fillEllipse(0, -16, 30, 32).strokeEllipse(0, -16, 30, 32);
  g.fillCircle(4, -37, 11).strokeCircle(4, -37, 11);
  g.fillStyle(INK).fillCircle(8, -38, 2);
  g.fillStyle(0xe8a0a8).fillCircle(14, -34, 1.6);
}

export function paintDeer(g: G) {
  g.fillStyle(0x9b6b3d);
  for (const x of [-18, -11, 9, 16]) g.fillRect(x, -26, 4, 26);
  g.fillStyle(0xc68e54).fillEllipse(0, -33, 52, 25).fillRoundedRect(14, -56, 10, 28, 4).fillEllipse(23, -58, 19, 13);
  g.fillCircle(-26, -38, 4);
  g.lineStyle(2, 0x6b4a2a);
  g.lineBetween(19, -63, 15, -76).lineBetween(15, -76, 10, -80).lineBetween(16, -72, 21, -79);
  g.lineBetween(24, -63, 27, -75).lineBetween(27, -75, 32, -79);
  g.fillStyle(CREAM);
  for (const [x, y] of [[-14, -37], [-5, -31], [4, -38], [-9, -41], [9, -30]]) g.fillCircle(x, y, 2.2);
  g.fillStyle(INK).fillCircle(26, -59, 1.8).fillCircle(32, -56, 1.6);
}

export function paintMonkey(g: G) {
  g.lineStyle(5, 0x5d3820).beginPath().arc(-20, -24, 11, 0.4, Math.PI * 1.6).strokePath();
  g.fillStyle(0x7a4a2a).fillEllipse(0, -20, 32, 38);
  g.fillCircle(-12, -46, 5).fillCircle(12, -46, 5).fillCircle(0, -43, 14);
  g.fillStyle(0xd9b48a).fillEllipse(1, -41, 18, 16).fillEllipse(1, -17, 15, 20);
  g.fillStyle(INK).fillCircle(-3, -43, 1.8).fillCircle(5, -43, 1.8);
  g.lineStyle(1.5, INK).beginPath().arc(1, -38, 4, 0.3, Math.PI - 0.3).strokePath();
}

export function paintTree(g: G, variant: number) {
  g.fillStyle(0x6b4a2a).fillRoundedRect(-9, -62, 18, 62, 5);
  g.lineStyle(2, 0x1b4334);
  const leaves: [number, number, number, number][] = [
    [-24, -80, 32, 0x2a6148], [22, -84, 30, 0x2f6b4f], [0, -108, 36, variant % 2 ? 0x3f8a62 : 0x357a57],
  ];
  for (const [x, y, r, c] of leaves) g.fillStyle(c).fillCircle(x, y, r).strokeCircle(x, y, r);
  // dot-and-dash decoration (inspired by Gond motifs; not a claim of authentic Gond art)
  g.fillStyle(GOLD, 0.75);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    g.fillCircle(Math.cos(a) * 24, -108 + Math.sin(a) * 24, 2);
  }
  g.fillStyle(CREAM, 0.6);
  for (let i = 0; i < 5; i++) g.fillRect(-36 + i * 6, -78 + (i % 2) * 5, 3, 1.5).fillRect(12 + i * 6, -82 + (i % 2) * 5, 3, 1.5);
}

export function paintRock(g: G) {
  g.fillStyle(0x8d8f8a).fillEllipse(0, -14, 52, 32);
  g.lineStyle(2, 0x5f615d).strokeEllipse(0, -14, 52, 32);
  g.fillStyle(0xb9bbb5).fillEllipse(-7, -21, 26, 10);
}

export function paintBanyan(g: G) {
  g.lineStyle(3, 0x4a331d);
  for (const x of [-92, -70, -50, 46, 66, 90]) g.lineBetween(x, -112, x + (x % 4), -18 - (Math.abs(x) % 30));
  g.fillStyle(0x5d4126).fillRoundedRect(-28, -120, 56, 120, 14);
  g.lineStyle(2, 0x3a2915).lineBetween(-10, -110, -12, -6).lineBetween(8, -110, 11, -6);
  g.lineStyle(2, 0x1b4334);
  const canopy: [number, number, number, number][] = [
    [-78, -138, 44, 0x2a6148], [78, -138, 44, 0x2a6148], [-36, -166, 50, 0x2f6b4f], [38, -166, 50, 0x2f6b4f], [0, -146, 54, 0x357a57],
  ];
  for (const [x, y, r, c] of canopy) g.fillStyle(c).fillCircle(x, y, r).strokeCircle(x, y, r);
  g.fillStyle(GOLD, 0.7);
  for (let i = 0; i < 14; i++) g.fillCircle(-96 + i * 15, -150 - Math.sin(i * 0.9) * 22, 2.2);
}

export function paintWell(g: G) {
  g.fillStyle(0x6b4a2a).fillRect(-44, -98, 6, 62).fillRect(38, -98, 6, 62);
  g.fillStyle(0x8a3f1c).fillTriangle(-56, -96, 56, -96, 0, -124);
  g.fillStyle(0x8d8f8a).fillRect(-46, -42, 92, 34).fillEllipse(0, -8, 92, 30);
  g.lineStyle(2, 0x5f615d);
  for (const x of [-30, -8, 16, 34]) g.lineBetween(x, -30, x, -4);
  g.lineBetween(-46, -24, 46, -24);
  g.fillStyle(0xb9bbb5).fillEllipse(0, -42, 92, 30);
  g.strokeEllipse(0, -42, 92, 30);
  g.fillStyle(0x0d1f1b).fillEllipse(0, -42, 68, 20);
}

export function paintPortal(g: G) {
  g.fillStyle(GOLD).fillRoundedRect(-60, -170, 120, 170, { tl: 60, tr: 60, bl: 6, br: 6 });
  g.lineStyle(3, 0xb8923a).strokeRoundedRect(-60, -170, 120, 170, { tl: 60, tr: 60, bl: 6, br: 6 });
  g.fillStyle(0x163a2f).fillRoundedRect(-46, -156, 92, 156, { tl: 46, tr: 46, bl: 2, br: 2 });
  g.fillStyle(0xb8923a);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    g.fillCircle(Math.cos(a) * 53, -110 + Math.sin(a) * 53, 2.5);
  }
}

export function paintPortalGlow(g: G) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.fillStyle(i % 2 ? 0x3f8a62 : 0x7fc4a0, 0.55).fillEllipse(Math.cos(a) * 16, Math.sin(a) * 16, 34, 34);
  }
  g.fillStyle(CREAM, 0.8).fillCircle(0, 0, 9);
}

/** Lotus mark: five-petal outline. Shape, not only colour, tells it apart from the stones. */
export function paintLotus(g: G) {
  g.lineStyle(2.5, GOLD).fillStyle(GOLD, 0.35);
  for (const deg of [-160, -125, -90, -55, -20]) {
    const a = (deg * Math.PI) / 180, l = deg === -90 ? 22 : 17;
    const tip = { x: Math.cos(a) * l, y: Math.sin(a) * l };
    const s1 = { x: Math.cos(a + 1.1) * 6, y: Math.sin(a + 1.1) * 6 }, s2 = { x: Math.cos(a - 1.1) * 6, y: Math.sin(a - 1.1) * 6 };
    g.fillTriangle(s1.x, s1.y, tip.x, tip.y, s2.x, s2.y).strokeTriangle(s1.x, s1.y, tip.x, tip.y, s2.x, s2.y);
  }
  g.beginPath().arc(0, -2, 20, 0.25, Math.PI - 0.25).strokePath();
}

export function paintStone(g: G) {
  g.fillStyle(0x5f615d).fillEllipse(0, 4, 58, 30);
  g.fillStyle(0x8d8f8a).fillEllipse(0, 0, 56, 28);
  g.lineStyle(2.5, 0xb9bbb5).strokeEllipse(0, -1, 46, 20);
}

export function paintDiamond(g: G) {
  g.fillStyle(GOLD).fillPoints([{ x: 0, y: -10 }, { x: 9, y: 0 }, { x: 0, y: 10 }, { x: -9, y: 0 }], true);
  g.lineStyle(2, INK).strokePoints([{ x: 0, y: -10 }, { x: 9, y: 0 }, { x: 0, y: 10 }, { x: -9, y: 0 }], true);
}

export function paintJugnuGlow(g: G) {
  for (let r = 78; r >= 18; r -= 5) g.fillStyle(GOLD, 0.04).fillCircle(0, 0, r);
}

export function paintJugnu(g: G) {
  g.fillStyle(CREAM, 0.55).fillEllipse(-9, -11, 16, 20).fillEllipse(7, -12, 16, 20);
  g.lineStyle(1, 0xb8923a, 0.8).strokeEllipse(-9, -11, 16, 20).strokeEllipse(7, -12, 16, 20);
  g.fillStyle(GOLD).fillEllipse(0, 0, 26, 20);
  g.lineStyle(1.5, 0xb8923a).strokeEllipse(0, 0, 26, 20);
  g.fillStyle(0xfffbe8).fillEllipse(-7, 3, 10, 9);
  g.fillStyle(INK).fillCircle(3, -2, 3.6).fillCircle(10, -2, 3.2);
  g.fillStyle(0xffffff).fillCircle(4, -3, 1.3).fillCircle(11, -3, 1.2);
  g.fillStyle(0xb8923a).fillCircle(-2, 6, 1).fillCircle(2, 7, 1).fillCircle(6, 6, 1);
}
