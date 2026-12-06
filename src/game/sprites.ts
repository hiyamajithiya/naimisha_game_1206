import * as Phaser from 'phaser';
import { setAnchor } from '../state/store';
import { DEER, GATHERING, PATHS, POND, TRAILS, VIEW, WORLD, rng } from './map';

/**
 * All art is original and painted in code with the Canvas 2D API, then baked into textures.
 * Gradients give every form a lit side and a shadow side (light comes from the top-left),
 * which is what makes the flat world read as 2.5D. No downloaded or generated images.
 */

type C = CanvasRenderingContext2D;
type Tone = [light: string, mid: string, dark: string];
const SS = 2; // supersample so sprites stay crisp when the canvas is scaled up
const TAU = Math.PI * 2;

const SKIN: Tone = ['#f6cfa2', '#cf9562', '#8c5a34'];
const KURTA: Tone = ['#ffad6e', '#d9713c', '#8a3c18'];
const BARK: Tone = ['#a57a4a', '#5b3d22', '#1f1309'];
const STONE: Tone = ['#e6e9e2', '#8d8f8a', '#383b39'];
const FUR: Tone = ['#fffaf0', '#f0dfbb', '#b0966a'];
const DEERC: Tone = ['#f3c990', '#c68e54', '#76491f'];
const LIONC: Tone = ['#f9d48a', '#d79a45', '#85551a'];
const MANE: Tone = ['#d98a3a', '#8f4c18', '#371a06'];
const MONK: Tone = ['#b07844', '#7a4a2a', '#371e10'];
const FOLIAGE: Tone[] = [
  ['#9be8ae', '#2f7d57', '#0a2a20'],
  ['#86dcc0', '#27766a', '#082826'],
  ['#c1e394', '#4f8349', '#152e1a'],
];

function grad(g: CanvasGradient, stops: string[]) {
  stops.forEach((s, i) => g.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), s));
  return g;
}
const lin = (c: C, x0: number, y0: number, x1: number, y1: number, ...stops: string[]) => grad(c.createLinearGradient(x0, y0, x1, y1), stops);
const rad = (c: C, x: number, y: number, r0: number, r1: number, ...stops: string[]) => grad(c.createRadialGradient(x, y, r0, x, y, r1), stops);

function ell(c: C, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}
/** Shaded ellipsoid: highlight up-left, core shadow down-right. */
function ball(c: C, x: number, y: number, rx: number, tone: Tone, ry = rx, rot = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, ry / rx);
  ell(c, 0, 0, rx, rx, grad(c.createRadialGradient(-rx * 0.38, -rx * 0.42, rx * 0.05, 0, 0, rx * 1.08), tone));
  c.restore();
}
function limb(c: C, x0: number, y0: number, x1: number, y1: number, w: number, col: string | CanvasGradient) {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.lineCap = 'round';
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke();
}
function eye(c: C, x: number, y: number, r: number) {
  ell(c, x, y, r, r * 1.15, '#fff');
  ell(c, x + r * 0.25, y + r * 0.1, r * 0.68, r * 0.8, '#1b130f');
  ell(c, x + r * 0.5, y - r * 0.35, r * 0.28, r * 0.28, '#fff');
}

/** One light pass over everything painted so far, so clustered shapes read as a single lit volume. */
function shade(c: C, lx: number, ly: number, reach: number) {
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = grad(c.createRadialGradient(lx, ly, 8, lx, ly, reach), ['rgba(225,255,215,.34)', 'rgba(0,0,0,0)', 'rgba(0,12,10,.55)']);
  c.fillRect(0, 0, 2000, 2000);
  c.restore();
}

// ---------- characters (all face right; flipped in code) ----------

const PINK: Tone = ['#ffa3c8', '#d9457f', '#84204a'];

function player(c: C, girl = false) {
  const cloth = girl ? PINK : KURTA, flare = girl ? 5 : 0;
  if (girl) {
    limb(c, 27, 34, 21, 66, 8.5, '#1c1310');
    ell(c, 21.5, 62, 5, 2.6, '#f5cf72');
    ball(c, 20, 71, 4.5, ['#4a362c', '#1c1310', '#0c0806'], 6);
  }
  limb(c, 34, 82, 33, 98, 9, '#2b1d14');
  limb(c, 46, 82, 47, 98, 9, '#3f2c20');
  ell(c, 36, 100, 8, 4.5, '#b8935c');
  ell(c, 50, 100, 8.5, 4.5, '#dcb980');
  c.beginPath();
  c.moveTo(27, 47);
  c.quadraticCurveTo(40, 40, 53, 47);
  c.lineTo(58 + flare, 83);
  c.quadraticCurveTo(40, 93 + flare, 22 - flare, 83);
  c.closePath();
  c.fillStyle = lin(c, 22, 44, 58, 90, ...cloth);
  c.fill();
  c.beginPath();
  c.moveTo(23 - flare, 80);
  c.quadraticCurveTo(40, 89 + flare, 57 + flare, 80);
  c.lineWidth = 3;
  c.strokeStyle = '#f5cf72';
  c.stroke();
  limb(c, 43, 47, 43, 64, 1.4, 'rgba(110,45,15,.7)');
  for (const y of [51, 57, 63]) ell(c, 45.5, y, 1.3, 1.3, '#f5cf72');
  limb(c, 29, 49, 53, 72, 3.5, '#4a2f1a');
  c.fillStyle = lin(c, 46, 66, 64, 84, '#a87644', '#52331c');
  c.beginPath();
  c.roundRect(47, 67, 17, 15, 4);
  c.fill();
  c.fillStyle = 'rgba(40,22,10,.45)';
  c.beginPath();
  c.roundRect(47, 67, 17, 6, 3);
  c.fill();
  ell(c, 55.5, 74, 1.8, 1.8, '#f5cf72');
  limb(c, 32, 53, 30, 70, 8.5, lin(c, 26, 50, 36, 72, cloth[0], cloth[1]));
  ell(c, 30, 74, 4.6, 4.6, SKIN[1]);
  ell(c, 40, 44, 5.5, 5, '#b57f52');
  ball(c, 41, 28, 17, SKIN);
  ell(c, 28.5, 30, 3.6, 5, SKIN[1]);
  c.beginPath();
  c.moveTo(24, 31);
  c.bezierCurveTo(19, 5, 58, 0, 59.5, 24);
  c.quadraticCurveTo(52, 13, 40, 16.5);
  c.quadraticCurveTo(30, 18, 29.5, 32);
  c.closePath();
  c.fillStyle = lin(c, 24, 6, 58, 30, '#4a362c', '#120c0a');
  c.fill();
  c.beginPath();
  c.arc(40, 24, 14, -2.3, -1.3);
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(255,255,255,.22)';
  c.stroke();
  eye(c, 45, 29, 3.6);
  eye(c, 53.5, 29, 3.2);
  if (girl) {
    ell(c, 30, 37, 4.2, 8, '#1c1310', 0.15);
    ell(c, 50, 21.5, 1.5, 1.5, '#d9204a');
    ell(c, 28.5, 36, 1.8, 1.8, '#f5cf72');
    limb(c, 42, 25.5, 40.5, 24, 1, '#1b130f');
    limb(c, 56.5, 26, 58, 24.5, 1, '#1b130f');
  }
  c.beginPath();
  c.arc(49, 34.5, 4.2, 0.25, Math.PI - 0.25);
  c.lineWidth = 1.5;
  c.strokeStyle = '#6a3a25';
  c.stroke();
  ell(c, 42, 35.5, 3.6, 2.1, 'rgba(232,110,90,.35)');
}

function rabbit(c: C) {
  ball(c, 15, 80, 8.5, ['#ffffff', '#f4ead2', '#bfae86']);
  for (const [x, rot] of [[30, -0.12], [44, 0.22]] as const) {
    ball(c, x, 24, 6.8, FUR, 22, rot);
    ell(c, x + 0.5, 25, 3, 16, lin(c, x, 8, x, 42, '#f6b6bd', '#d98793'), rot);
  }
  ball(c, 26, 82, 14, FUR);
  ball(c, 35, 73, 19, FUR, 22);
  ell(c, 43, 74, 8, 13, 'rgba(255,255,255,.65)');
  ell(c, 28, 95.5, 10.5, 4.6, '#dcc79c');
  ell(c, 45, 95.5, 9, 4.5, '#f3e4c2');
  ball(c, 40, 50, 15.5, FUR);
  ell(c, 48, 56, 7, 5, 'rgba(255,255,255,.6)');
  eye(c, 45, 47.5, 4.2);
  ell(c, 54.5, 53, 2.3, 1.9, '#e58c98');
  c.lineWidth = 0.9;
  c.strokeStyle = 'rgba(80,60,40,.55)';
  for (const dy of [-2, 1, 4]) {
    c.beginPath();
    c.moveTo(53, 55);
    c.lineTo(66, 54 + dy);
    c.stroke();
  }
  ell(c, 47, 79, 4.6, 6.2, '#fffaf0');
}

function deer(c: C) {
  limb(c, 34, 84, 32, 116, 6, '#84552a');
  limb(c, 78, 84, 80, 116, 6, '#84552a');
  limb(c, 45, 86, 45, 117, 6.5, '#b87e45');
  limb(c, 70, 86, 71, 117, 6.5, '#b87e45');
  for (const x of [32, 45, 71, 80]) ell(c, x, 118, 4, 2.6, '#2a1a12');
  ball(c, 22, 66, 6, ['#fff', '#eee', '#b9b9b9'], 8.5, 0.4);
  ball(c, 56, 72, 34, DEERC, 19);
  ell(c, 56, 85, 24, 5.5, 'rgba(255,245,225,.5)');
  c.beginPath();
  c.moveTo(71, 76);
  c.quadraticCurveTo(80, 50, 85, 33);
  c.lineTo(99, 38);
  c.quadraticCurveTo(97, 62, 89, 82);
  c.closePath();
  c.fillStyle = lin(c, 72, 40, 98, 70, ...DEERC);
  c.fill();
  ball(c, 86, 25, 4.2, DEERC, 9.5, -0.7);
  ball(c, 96, 34, 13, DEERC, 10.5, 0.15);
  ball(c, 106.5, 38, 7.2, ['#fae2bd', '#d9a870', '#96673a'], 5.6);
  ell(c, 112.5, 37, 2.6, 2.1, '#2a1a12');
  c.lineCap = 'round';
  c.strokeStyle = '#ecdcb8';
  c.lineWidth = 3;
  const antler = (pts: number[]) => {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    c.stroke();
  };
  antler([90, 26, 85, 10, 92, 2]);
  antler([88.5, 14, 85, 10, 81, 7]);
  antler([96, 26, 100, 12, 108, 6]);
  antler([100, 15, 102, 9, 104, 3]);
  for (const [x, y] of [[40, 62], [50, 58], [60, 63], [70, 59], [46, 70], [64, 71], [33, 68]]) ell(c, x, y, 2.6, 2.2, 'rgba(255,250,235,.9)');
  eye(c, 98, 31.5, 3.3);
}

function monkey(c: C) {
  c.beginPath();
  c.moveTo(24, 88);
  c.bezierCurveTo(-2, 84, 0, 48, 15, 50);
  c.bezierCurveTo(22, 51, 21, 60, 14, 59);
  c.lineCap = 'round';
  c.lineWidth = 7;
  c.strokeStyle = lin(c, 0, 50, 24, 90, '#8a5630', '#4a2a16');
  c.stroke();
  ball(c, 44, 70, 20, MONK, 24);
  ell(c, 46, 74, 12, 16, lin(c, 36, 60, 56, 90, '#f0d2a8', '#c79c6c'));
  ball(c, 30, 88, 12, MONK, 8);
  ball(c, 58, 88, 12, MONK, 8);
  ell(c, 36, 94.5, 8, 4, '#d9b48a');
  ell(c, 64, 94.5, 8, 4, '#d9b48a');
  limb(c, 27, 62, 29, 83, 8, '#643a1f');
  limb(c, 61, 62, 61, 83, 8, '#80502e');
  ell(c, 29, 86, 4.6, 4.6, '#d9b48a');
  ell(c, 61, 86, 4.6, 4.6, '#d9b48a');
  for (const x of [25, 63]) {
    ball(c, x, 36, 7.5, MONK);
    ell(c, x, 36, 4, 4.5, '#e3bf94');
  }
  ball(c, 44, 38, 18.5, MONK);
  const face = lin(c, 34, 28, 56, 52, '#f6dcb6', '#d3a878');
  ell(c, 39, 36, 8.2, 9, face);
  ell(c, 50, 36, 8.2, 9, face);
  ell(c, 44.5, 45, 10.5, 8, face);
  eye(c, 39.5, 36, 3.5);
  eye(c, 49.5, 36, 3.5);
  ell(c, 43.2, 43, 0.9, 0.9, '#4a2a16');
  ell(c, 46.2, 43, 0.9, 0.9, '#4a2a16');
  c.beginPath();
  c.arc(44.7, 45.5, 5, 0.3, Math.PI - 0.3);
  c.lineWidth = 1.4;
  c.strokeStyle = '#4a2a16';
  c.stroke();
  ell(c, 44, 20.5, 5, 3, MONK[2]);
}

function wing(c: C) {
  ell(c, 20, 26, 15, 25, rad(c, 16, 18, 1, 27, 'rgba(255,255,255,.9)', 'rgba(170,225,255,.3)'));
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(255,255,255,.75)';
  c.stroke();
  for (const dx of [-7, 0, 7]) {
    c.beginPath();
    c.moveTo(20, 52);
    c.quadraticCurveTo(20 + dx * 0.6, 30, 20 + dx, 6);
    c.lineWidth = 0.7;
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.stroke();
  }
}

function jugnu(c: C) {
  c.save();
  c.shadowColor = '#ffe27a';
  c.shadowBlur = 16;
  ball(c, 24, 37, 13, ['#fffef2', '#ffe27a', '#f0a22c'], 11.5);
  c.restore();
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(170,105,20,.45)';
  for (const x of [19, 25]) {
    c.beginPath();
    c.ellipse(x, 37, 3.5, 11, 0, -1.2, 1.2);
    c.stroke();
  }
  ball(c, 38, 35.5, 10, ['#fbe09a', '#c98f2e', '#62400f']);
  ball(c, 49, 33, 9.5, ['#ffedb4', '#e0a93c', '#73490f']);
  eye(c, 50.5, 32, 4.3);
  eye(c, 57.5, 33.5, 3.3);
  ell(c, 49, 24.8, 1.4, 1.4, '#d9502c');
  c.lineWidth = 1.2;
  c.strokeStyle = '#73490f';
  c.lineCap = 'round';
  for (const [x1, y1] of [[53, 14], [61, 17]]) {
    c.beginPath();
    c.moveTo(51, 25);
    c.quadraticCurveTo(50, 16, x1, y1);
    c.stroke();
    ell(c, x1, y1, 1.6, 1.6, '#ffe27a');
  }
  c.beginPath();
  c.arc(54, 37, 3.2, 0.3, Math.PI - 0.5);
  c.stroke();
  for (const x of [33, 38, 43]) limb(c, x, 43, x + 1.5, 48, 1.1, '#62400f');
}

// ---------- companions the player can choose instead of Jugnu ----------

function horse(c: C, coat: Tone, mane: string[], horn: boolean) {
  c.lineCap = 'round';
  mane.forEach((col, i) => {
    c.beginPath();
    c.moveTo(24, 56);
    c.bezierCurveTo(4 - i * 2, 60 + i * 4, 4 + i * 3, 88, 14 + i * 4, 94);
    c.lineWidth = 7;
    c.strokeStyle = col;
    c.stroke();
  });
  limb(c, 34, 70, 33, 92, 9, coat[2]);
  limb(c, 66, 70, 67, 92, 9, coat[2]);
  limb(c, 43, 72, 43, 93, 9.5, coat[1]);
  limb(c, 75, 72, 76, 93, 9.5, coat[1]);
  for (const x of [33, 43, 67, 76]) ell(c, x, 95, 5.6, 3.2, horn ? '#f5cf72' : '#5a3a22');
  ball(c, 53, 60, 28, coat, 19);
  c.beginPath();
  c.moveTo(63, 64);
  c.quadraticCurveTo(67, 40, 73, 28);
  c.lineTo(91, 36);
  c.quadraticCurveTo(87, 56, 79, 72);
  c.closePath();
  c.fillStyle = lin(c, 64, 30, 90, 66, ...coat);
  c.fill();
  ball(c, 80, 17, 4.2, coat, 8.5, -0.3);
  ball(c, 88, 32, 15.5, coat, 13.5, 0.2);
  ball(c, 99.5, 38, 8.6, [coat[0], coat[0], coat[1]], 7.2);
  if (!horn) ell(c, 93, 26, 2.6, 7, 'rgba(255,255,255,.8)', 0.5);
  ell(c, 104.5, 37.5, 1.2, 1.6, '#7a5a4a');
  c.beginPath();
  c.arc(99, 39, 5, 0.5, 2.1);
  c.lineWidth = 1.3;
  c.strokeStyle = '#7a5a4a';
  c.stroke();
  mane.forEach((col, i) => ball(c, 77 - i * 3.6, 23 + i * 9.5, 8.6, [col, col, col], 10.5, 0.5));
  ball(c, 85, 19, 6.2, [mane[0], mane[0], mane[0]], 5);
  eye(c, 90, 30, 4.4);
  limb(c, 87, 25, 85, 23, 1.1, '#2a2030');
  ell(c, 84.5, 38, 3.6, 2.2, 'rgba(255,120,160,.4)');
  if (horn) {
    c.shadowColor = '#ffe9a0';
    c.shadowBlur = 10;
    c.beginPath();
    c.moveTo(87, 20);
    c.lineTo(94, 18);
    c.lineTo(98, 1);
    c.closePath();
    c.fillStyle = lin(c, 86, 20, 98, 2, '#c98f2e', '#f5cf72', '#fffbe0');
    c.fill();
    c.shadowBlur = 0;
    for (const u of [0.25, 0.5, 0.75]) limb(c, 87 + 11 * u * 0.4 + 1, 20 - 18 * u, 94 + 4 * u - 1, 18 - 17 * u, 0.9, 'rgba(140,90,20,.6)');
  } else ball(c, 86, 22, 2.6, ['#fffbe0', '#f5cf72', '#f5cf72']);
}

function elephant(c: C) {
  const E: Tone = ['#d3deec', '#93a7c1', '#4b5d78'];
  limb(c, 22, 56, 13, 74, 3, E[2]);
  ell(c, 12.5, 77, 2.6, 4, '#3a4860');
  limb(c, 36, 70, 36, 89, 16, E[2]);
  limb(c, 63, 72, 63, 90, 16, E[1]);
  for (const x of [58, 63, 68]) ell(c, x, 95, 2.2, 1.8, '#fff3d6');
  ball(c, 48, 58, 31, E, 25);
  c.beginPath();
  c.moveTo(29, 41);
  c.quadraticCurveTo(46, 30, 64, 39);
  c.lineTo(62, 62);
  c.quadraticCurveTo(46, 67, 31, 62);
  c.closePath();
  c.fillStyle = lin(c, 30, 34, 64, 66, '#f06a98', '#a01f52');
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = '#f5cf72';
  c.stroke();
  for (const [x, y] of [[38, 46], [47, 44], [56, 46], [42, 55], [52, 55]]) ell(c, x, y, 1.6, 1.6, '#f5cf72');
  ball(c, 65, 40, 15, [E[1], E[1], E[2]], 20, -0.2);
  ell(c, 65.5, 41, 9, 14, 'rgba(240,160,175,.5)', -0.2);
  ball(c, 80, 42, 21.5, E);
  c.beginPath();
  c.moveTo(95, 46);
  c.bezierCurveTo(110, 52, 106, 80, 94, 72);
  c.lineCap = 'round';
  c.lineWidth = 10.5;
  c.strokeStyle = lin(c, 92, 46, 108, 78, E[0], E[1]);
  c.stroke();
  eye(c, 84, 38, 4.2);
  limb(c, 80, 31, 87, 31.5, 1.4, E[2]);
  ell(c, 79, 47, 3.8, 2.4, 'rgba(255,120,160,.4)');
  c.beginPath();
  c.arc(86, 52, 5, 0.6, 2.2);
  c.lineWidth = 1.3;
  c.strokeStyle = E[2];
  c.stroke();
  ell(c, 82, 25, 2.8, 2.8, '#f5cf72');
  ell(c, 82, 25, 1.2, 1.2, '#d9204a');
}

/** The lion: proud and calm, sitting upright. Never shown hurt or falling. */
function lion(c: C) {
  c.beginPath();
  c.moveTo(34, 124);
  c.bezierCurveTo(4, 128, 2, 96, 16, 88);
  c.lineCap = 'round';
  c.lineWidth = 6;
  c.strokeStyle = LIONC[1];
  c.stroke();
  ball(c, 17, 86, 7.5, MANE);
  ball(c, 50, 106, 30, LIONC, 27);
  ball(c, 76, 94, 33, LIONC, 31);
  for (const x of [92, 110]) {
    limb(c, x, 98, x + 2, 130, 14, lin(c, x - 7, 0, x + 9, 0, LIONC[0], LIONC[2]));
    ball(c, x + 4, 135, 10, LIONC, 6);
  }
  ball(c, 52, 132, 15, LIONC, 7);
  ell(c, 99, 100, 13, 22, 'rgba(255,238,200,.45)');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    ball(c, 102 + Math.cos(a) * 30, 56 + Math.sin(a) * 30, 13, MANE);
  }
  ball(c, 102, 56, 34, MANE);
  for (const x of [84, 122]) {
    ball(c, x, 33, 8, LIONC);
    ell(c, x, 34, 4, 4.5, '#8f4c18');
  }
  ball(c, 104, 56, 23, LIONC);
  ball(c, 111, 68, 12, ['#fff6de', '#efd7a6', '#b08a50'], 9.5);
  c.beginPath();
  c.moveTo(106, 60);
  c.lineTo(118, 60);
  c.lineTo(112, 67);
  c.closePath();
  c.fillStyle = '#3a2212';
  c.fill();
  limb(c, 112, 67, 112, 72, 1.4, '#3a2212');
  c.beginPath();
  c.arc(107.5, 71, 4.5, 0.1, Math.PI * 0.9);
  c.moveTo(121, 71);
  c.arc(116.5, 71, 4.5, 0.1, Math.PI * 0.9);
  c.lineWidth = 1.4;
  c.strokeStyle = '#3a2212';
  c.stroke();
  eye(c, 97, 52, 3.8);
  eye(c, 113, 52, 3.6);
  limb(c, 91, 45, 101, 48, 2.4, '#4a260a');
  limb(c, 109, 48, 119, 45, 2.4, '#4a260a');
  for (const [x, y] of [[104, 69], [106, 72], [118, 69], [116, 72]]) ell(c, x, y, 0.8, 0.8, '#6a4a2a');
}

function diya(c: C) {
  ell(c, 22, 34, 17, 4, 'rgba(0,8,6,.4)');
  c.beginPath();
  c.moveTo(3, 20);
  c.quadraticCurveTo(22, 46, 41, 20);
  c.quadraticCurveTo(22, 27, 3, 20);
  c.fillStyle = lin(c, 3, 18, 41, 36, '#e89a66', '#b5562a', '#5f2810');
  c.fill();
  ell(c, 22, 20, 19, 5, lin(c, 3, 16, 41, 24, '#f6b98a', '#8a3f1c'));
  ell(c, 22, 20.5, 14, 3, '#3a1a0a');
  for (let x = 9; x <= 35; x += 6.5) ell(c, x, 27 + Math.sin((x - 3) / 12) * 3.2, 1.2, 1.2, '#f5cf72');
}

function flame(c: C) {
  c.shadowColor = '#ffb040';
  c.shadowBlur = 12;
  c.beginPath();
  c.moveTo(14, 34);
  c.bezierCurveTo(2, 28, 8, 14, 14, 3);
  c.bezierCurveTo(20, 14, 26, 28, 14, 34);
  c.fillStyle = lin(c, 0, 4, 0, 34, '#fff6c0', '#ffc24a', '#f0702a');
  c.fill();
  c.shadowBlur = 0;
  ell(c, 14, 26, 3.5, 6, 'rgba(255,255,255,.85)');
}

// ---------- world props ----------

function tree(c: C, v: number) {
  const F = FOLIAGE[v % 3], r = rng(40 + v);
  c.beginPath();
  c.moveTo(82, 270);
  c.quadraticCurveTo(100, 262, 100, 214);
  c.lineTo(103, 138);
  c.lineTo(120, 138);
  c.lineTo(123, 214);
  c.quadraticCurveTo(123, 262, 142, 270);
  c.quadraticCurveTo(111, 277, 82, 270);
  c.fillStyle = lin(c, 92, 0, 132, 0, ...BARK);
  c.fill();
  for (let i = 0; i < 7; i++) limb(c, 103 + i * 2.6, 150 + r() * 30, 103 + i * 2.8, 215 + r() * 40, 1, 'rgba(20,10,4,.35)');
  ell(c, 111, 150, 26, 18, 'rgba(4,14,10,.55)');
  const soft: Tone = [F[1], F[1], F[1]];
  for (const [x, y, rr] of [[64, 122, 52], [156, 120, 54], [110, 84, 62], [110, 138, 50]]) ball(c, x, y, rr, [F[2], F[2], F[2]]);
  for (const [x, y, rr] of [[50, 146, 40], [170, 146, 42], [112, 120, 56], [80, 92, 44], [142, 94, 44]]) ball(c, x, y, rr, soft);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU, d = 78 + r() * 16;
    ell(c, 110 + Math.cos(a) * d * 1.08, 108 + Math.sin(a) * d * 0.8, 12 + r() * 8, 7 + r() * 5, F[1], a);
  }
  for (const [x, y, rr] of [[92, 70, 38], [126, 58, 34], [70, 118, 30], [146, 126, 30]]) ball(c, x, y, rr, [F[0], F[1], F[1]]);
  shade(c, 66, 44, 190);
  for (let i = 0; i < 90; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 86, x = 110 + Math.cos(a) * d * 1.05, y = 108 + Math.sin(a) * d * 0.800;
    const lit = x + y < 215;
    ell(c, x, y, 3.2, 1.7, lit ? 'rgba(215,255,215,.26)' : 'rgba(2,12,8,.26)', r() * 3);
  }
  // dot arcs, inspired by Gond motifs (decoration only; not a claim of authentic Gond art)
  for (const [cx, cy, rr] of [[92, 70, 30], [126, 58, 26], [112, 120, 44]])
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * 1.05 + (i / 7) * Math.PI * 0.700;
      ell(c, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.5, 1.5, 'rgba(245,207,114,.6)');
    }
}

function banyan(c: C) {
  const r = rng(77);
  for (let i = 0; i < 16; i++) {
    const x = 60 + i * 23 + r() * 10;
    if (Math.abs(x - 230) < 60) continue;
    limb(c, x, 150 + r() * 30, x + (r() - 0.5) * 8, 300 + r() * 78, 1.5 + r() * 3.5, lin(c, x - 3, 0, x + 3, 0, BARK[0], BARK[2]));
  }
  for (const [x0, x1, top] of [[176, 214, 150], [246, 288, 146], [204, 262, 130]]) {
    c.beginPath();
    c.moveTo(x0 - 16, 384);
    c.quadraticCurveTo(x0 + 2, 360, x0 + 6, top);
    c.lineTo(x1 - 6, top);
    c.quadraticCurveTo(x1 - 2, 360, x1 + 18, 384);
    c.closePath();
    c.fillStyle = lin(c, x0 - 10, 0, x1 + 10, 0, ...BARK);
    c.fill();
  }
  for (let i = 0; i < 12; i++) limb(c, 186 + i * 8, 170 + r() * 40, 184 + i * 8.5, 330 + r() * 40, 1.2, 'rgba(15,8,3,.4)');
  ell(c, 232, 168, 120, 30, 'rgba(3,12,9,.6)');
  const F = FOLIAGE[0], soft: Tone = [F[1], F[1], F[1]];
  for (let i = 0; i < 8; i++) ball(c, 50 + i * 52, 138 + Math.sin(i * 1.7) * 14, 58, [F[2], F[2], F[2]]);
  for (let i = 0; i < 7; i++) ball(c, 70 + i * 54, 104 + Math.cos(i * 1.3) * 16, 60, soft);
  for (let i = 0; i < 44; i++) ell(c, 24 + r() * 412, 152 + r() * 34, 14 + r() * 8, 8 + r() * 5, F[1], r() * 3);
  for (let i = 0; i < 6; i++) ball(c, 92 + i * 56, 72 + Math.sin(i * 2.1) * 12, 48, [F[0], F[1], F[1]]);
  shade(c, 120, 30, 420);
  for (let i = 0; i < 160; i++) {
    const x = 20 + r() * 420, y = 30 + r() * 140;
    ell(c, x, y, 3.4, 1.8, x * 0.4 + y < 190 ? 'rgba(215,255,215,.24)' : 'rgba(2,12,8,.25)', r() * 3);
  }
  for (let i = 0; i < 22; i++) ell(c, 60 + i * 16, 66 + Math.sin(i * 0.7) * 22, 1.7, 1.7, 'rgba(245,207,114,.6)');
}

function rock(c: C) {
  c.beginPath();
  c.moveTo(8, 58);
  c.bezierCurveTo(2, 34, 22, 10, 46, 8);
  c.bezierCurveTo(74, 6, 94, 32, 88, 58);
  c.quadraticCurveTo(48, 68, 8, 58);
  c.fillStyle = lin(c, 14, 8, 84, 64, ...STONE);
  c.fill();
  c.beginPath();
  c.moveTo(20, 30);
  c.lineTo(44, 13);
  c.lineTo(62, 20);
  c.lineTo(40, 36);
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,.22)';
  c.fill();
  limb(c, 56, 24, 62, 46, 1.2, 'rgba(20,22,20,.4)');
  ell(c, 34, 14, 18, 6, 'rgba(70,140,80,.55)', -0.25);
  for (const x of [10, 20, 76, 84]) limb(c, x, 62, x + (x < 50 ? -3 : 3), 50, 1.6, '#3f8a62');
}

function well(c: C) {
  for (const x of [38, 134]) {
    c.fillStyle = lin(c, x, 0, x + 9, 0, '#a57a4a', '#3a2412');
    c.fillRect(x, 58, 9, 92);
  }
  limb(c, 44, 76, 138, 76, 5, '#6b4a2a');
  limb(c, 90, 76, 90, 122, 1.5, '#e0cba0');
  c.fillStyle = lin(c, 82, 0, 98, 0, '#b88a56', '#5a3a1c');
  c.beginPath();
  c.moveTo(82, 120);
  c.lineTo(98, 120);
  c.lineTo(96, 134);
  c.lineTo(84, 134);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(18, 68);
  c.lineTo(162, 68);
  c.lineTo(134, 28);
  c.lineTo(46, 28);
  c.closePath();
  c.fillStyle = lin(c, 0, 28, 0, 68, '#e79a68', '#8a3f1c');
  c.fill();
  c.strokeStyle = 'rgba(70,25,8,.45)';
  c.lineWidth = 1;
  for (let y = 38; y < 68; y += 10) {
    c.beginPath();
    c.moveTo(46 - (y - 28) * 0.7, y);
    c.lineTo(134 + (y - 28) * 0.7, y);
    c.stroke();
  }
  limb(c, 48, 29, 132, 29, 3, '#ffc79a');
  c.beginPath();
  c.moveTo(38, 140);
  c.lineTo(38, 184);
  c.ellipse(90, 184, 52, 14, 0, Math.PI, 0, true);
  c.lineTo(142, 140);
  c.closePath();
  c.fillStyle = lin(c, 38, 0, 142, 0, '#d2d5ce', '#8d8f8a', '#3f4240');
  c.fill();
  c.strokeStyle = 'rgba(20,22,20,.3)';
  c.lineWidth = 1.2;
  for (const [y, off] of [[152, 0], [164, 9], [176, 0]]) {
    c.beginPath();
    c.ellipse(90, y, 52, 14, 0, 0, Math.PI);
    c.stroke();
    for (let x = 48 + off; x < 140; x += 18) limb(c, x, y + 11 - Math.abs(x - 90) * 0.07, x, y + 1 - Math.abs(x - 90) * 0.07, 1.2, 'rgba(20,22,20,.3)');
  }
  ell(c, 90, 140, 56, 16.5, lin(c, 34, 126, 146, 156, '#f2f4ee', '#9a9c97'));
  ell(c, 90, 140, 42, 11.5, rad(c, 90, 143, 2, 42, '#123846', '#02080a'));
  ell(c, 82, 143, 15, 2.6, 'rgba(127,196,207,.45)');
  ell(c, 52, 150, 12, 5, 'rgba(70,140,80,.5)');
}

function portal(c: C) {
  const arch = (x0: number, x1: number) => {
    c.beginPath();
    c.moveTo(x0, 220);
    c.lineTo(x0, 96);
    c.arc(90, 96, (x1 - x0) / 2, Math.PI, 0);
    c.lineTo(x1, 220);
    c.closePath();
  };
  arch(18, 162);
  c.fillStyle = lin(c, 18, 0, 162, 0, '#fff0b8', '#e2b95a', '#86641e');
  c.fill();
  arch(35, 145);
  c.fillStyle = rad(c, 90, 130, 4, 120, '#d9ffe0', '#2f9a72', '#06241d');
  c.fill();
  c.lineWidth = 5;
  c.strokeStyle = 'rgba(40,25,5,.4)';
  c.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    ell(c, 90 + Math.cos(a) * 63.5, 96 + Math.sin(a) * 63.5, 2.6, 2.6, 'rgba(110,75,15,.75)');
  }
  for (const y of [120, 150, 180, 208]) for (const x of [26.5, 153.5]) ell(c, x, y, 2.6, 2.6, 'rgba(110,75,15,.75)');
  c.fillStyle = lin(c, 8, 0, 172, 0, '#f3d98f', '#a07a2a');
  c.beginPath();
  c.roundRect(8, 212, 164, 12, 4);
  c.fill();
}

function swirl(c: C) {
  for (let i = 0; i < 8; i++) {
    c.save();
    c.translate(60, 60);
    c.rotate((i / 8) * TAU);
    ell(c, 24, 0, 30, 11, rad(c, 14, 0, 1, 40, 'rgba(255,255,225,.75)', 'rgba(120,230,170,0)'), 0.35);
    c.restore();
  }
  ell(c, 60, 60, 12, 12, rad(c, 60, 60, 1, 12, '#ffffff', 'rgba(255,255,220,0)'));
}

function stone(c: C) {
  ell(c, 42, 34, 40, 15, 'rgba(8,40,50,.45)');
  ell(c, 42, 30, 36, 15, STONE[2]);
  ell(c, 42, 23, 36, 15, lin(c, 8, 8, 78, 40, '#eef1ea', '#84867f'));
  c.beginPath();
  c.ellipse(42, 23, 29, 10.5, 0, 3.4, 5.3);
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.stroke();
  ell(c, 54, 26, 9, 3, 'rgba(60,62,60,.25)');
}

function lotus(c: C) {
  c.shadowColor = '#ffd86b';
  c.shadowBlur = 14;
  for (const [a, len] of [[-1.15, 22], [1.15, 22], [-0.6, 27], [0.6, 27], [0, 33]]) {
    c.save();
    c.translate(42, 50);
    c.rotate(a);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(11, -len * 0.55, 0, -len);
    c.quadraticCurveTo(-11, -len * 0.55, 0, 0);
    c.fillStyle = lin(c, 0, 0, 0, -len, 'rgba(245,207,114,.25)', 'rgba(255,244,190,.75)');
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = '#fff3c0';
    c.stroke();
    c.restore();
  }
  c.beginPath();
  c.ellipse(42, 51, 26, 5, 0, 0, Math.PI);
  c.lineWidth = 2;
  c.strokeStyle = '#fff3c0';
  c.stroke();
}

function marker(c: C) {
  c.shadowColor = '#f5cf72';
  c.shadowBlur = 10;
  c.beginPath();
  c.moveTo(20, 6);
  c.lineTo(32, 20);
  c.lineTo(20, 40);
  c.lineTo(8, 20);
  c.closePath();
  c.fillStyle = lin(c, 8, 6, 32, 40, '#fff6cf', '#f5cf72', '#b8862a');
  c.fill();
  c.shadowBlur = 0;
  c.lineWidth = 2;
  c.strokeStyle = '#1e2a26';
  c.stroke();
}

function grassTufts(c: C, r: () => number, n: number, w: number, h: number, y0 = 0) {
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = y0 + r() * (h - y0), l = 4 + r() * 7;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (r() - 0.5) * 5, y - l * 0.6, x + (r() - 0.5) * 7, y - l);
    c.lineWidth = 1 + r();
    c.strokeStyle = r() < 0.5 ? 'rgba(120,200,140,.3)' : 'rgba(8,36,26,.3)';
    c.stroke();
  }
}

function ground(c: C) {
  const r = rng(5), { w, h } = WORLD;
  c.fillStyle = lin(c, 0, 0, w, h, '#1c4b39', '#2d6d4e', '#1f5540');
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 130; i++) {
    const x = r() * w, y = r() * h, rr = 70 + r() * 150;
    ell(c, x, y, rr, rr * 0.5, rad(c, x, y, 0, rr, r() < 0.55 ? 'rgba(90,170,110,.2)' : 'rgba(6,28,20,.24)', 'rgba(0,0,0,0)'));
  }
  ell(c, GATHERING.x, GATHERING.y - 40, 330, 190, rad(c, GATHERING.x, GATHERING.y - 40, 40, 330, 'rgba(120,200,130,.33)', 'rgba(120,200,130,0)'));
  grassTufts(c, r, 11000, w, h);

  // paths: soft dark verge, then earth, then a lighter worn centre
  c.lineCap = c.lineJoin = 'round';
  for (const [width, col, blur] of [[74, 'rgba(30,24,10,.42)', 10], [56, '#a98a57', 0], [36, '#c9a46b', 0]] as const) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.5)';
    c.shadowBlur = blur;
    c.lineWidth = width;
    c.strokeStyle = col;
    for (const [a, b] of PATHS) {
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.quadraticCurveTo((a.x + b.x) / 2 + (b.y - a.y) * 0.04, (a.y + b.y) / 2 - (b.x - a.x) * 0.04, b.x, b.y);
      c.stroke();
    }
    c.restore();
  }
  c.setLineDash([26, 30]);
  for (const [a, b] of TRAILS) {
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(b.x, b.y);
    c.lineWidth = 22;
    c.strokeStyle = 'rgba(201,164,107,.5)';
    c.stroke();
  }
  c.setLineDash([]);
  for (const [a, b] of PATHS)
    for (let i = 0; i < 46; i++) {
      const u = r(), x = a.x + (b.x - a.x) * u + (r() - 0.5) * 44, y = a.y + (b.y - a.y) * u + (r() - 0.5) * 44;
      ell(c, x, y, 2 + r() * 3.5, 1.4 + r() * 2, r() < 0.5 ? 'rgba(255,240,200,.3)' : 'rgba(70,50,20,.3)', r() * 3);
    }

  // tall grass by the deer
  for (let i = 0; i < 60; i++) {
    const x = DEER.x - 130 + r() * 110, y = DEER.y - 30 + r() * 46, l = 30 + r() * 30;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (r() - 0.5) * 12, y - l * 0.6, x + (r() - 0.5) * 22, y - l);
    c.lineWidth = 2.5;
    c.strokeStyle = r() < 0.5 ? '#3f9a66' : '#1f5a40';
    c.stroke();
  }

  // pond: raised bank, inner shadow under the lip, water that gets deeper toward the middle
  const { x: px, y: py, rx, ry } = POND;
  ell(c, px, py + 4, rx + 22, ry + 18, lin(c, px - rx, py - ry, px + rx, py + ry, '#dcbd86', '#8a6c3c'));
  ell(c, px, py, rx, ry, rad(c, px - 30, py + 10, 10, rx, '#0d3a4e', '#237083', '#5fb8bd'));
  c.save();
  c.beginPath();
  c.ellipse(px, py, rx, ry, 0, 0, TAU);
  c.clip();
  c.beginPath();
  c.ellipse(px, py - 12, rx + 4, ry + 4, 0, 0, TAU);
  c.lineWidth = 26;
  c.strokeStyle = 'rgba(2,20,30,.4)';
  c.stroke();
  for (let i = 0; i < 26; i++) {
    const x = px + (r() - 0.5) * rx * 1.6, y = py + (r() - 0.3) * ry * 1.3;
    limb(c, x, y, x + 14 + r() * 26, y, 1.4, 'rgba(210,245,250,.3)');
  }
  c.restore();
  for (const [dx, dy, s] of [[120, 50, 15], [150, 22, 11], [-150, 56, 13], [60, 78, 10]]) {
    c.beginPath();
    c.moveTo(px + dx, py + dy);
    c.arc(px + dx, py + dy, s, 0.4, TAU - 0.2);
    c.closePath();
    c.fillStyle = lin(c, px + dx - s, py + dy - s, px + dx + s, py + dy + s, '#7fd08a', '#256b44');
    c.fill();
  }
  ell(c, px + 126, py + 46, 4, 4, '#f6a9c0');
  for (let i = 0; i < 16; i++) {
    const x = px + rx - 46 + r() * 70, y = py - 30 + r() * 80, l = 34 + r() * 26;
    limb(c, x, y, x + (r() - 0.5) * 8, y - l, 2, '#2f7d57');
    ell(c, x, y - l, 2.6, 7, '#6b4a2a');
  }
  for (let i = 0; i < 330; i++) {
    const x = r() * w, y = r() * h, col = r() < 0.5 ? '#fff3d6' : '#f5cf72';
    for (let k = 0; k < 5; k++) ell(c, x + Math.cos(k * 1.257) * 2.6, y + Math.sin(k * 1.257) * 2.6, 1.3, 1.3, col);
    ell(c, x, y, 1.1, 1.1, '#d9713c');
  }
}

function hubBackdrop(c: C) {
  const r = rng(3), { w, h } = VIEW;
  c.fillStyle = lin(c, 0, 0, 0, 300, '#081230', '#123a52', '#2a6a5c');
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) ell(c, r() * w, r() * 210, 0.5 + r() * 1.3, 0.5 + r() * 1.3, `rgba(255,243,214,${0.3 + r() * 0.7})`);
  ell(c, 170, 86, 120, 120, rad(c, 170, 86, 20, 120, 'rgba(255,243,214,.35)', 'rgba(255,243,214,0)'));
  ell(c, 170, 86, 32, 32, rad(c, 160, 76, 2, 34, '#ffffff', '#f3e6c0'));
  for (const [base, amp, col, step] of [[205, 26, '#143a4a', 0.011], [232, 20, '#11403a', 0.017], [256, 14, '#0f3a2e', 0.027]] as const) {
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) c.lineTo(x, base + Math.sin(x * step + base) * amp + Math.sin(x * step * 3.3) * amp * 0.3 - (r() < 0.22 ? 10 + r() * 14 : 0));
    c.lineTo(w, h);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = lin(c, 0, base - 20, 0, base + 40, 'rgba(160,220,210,0)', 'rgba(160,220,210,.1)');
    c.fillRect(0, base - 20, w, 60);
  }
  c.beginPath();
  c.ellipse(w / 2, 560, 900, 320, 0, 0, TAU);
  c.fillStyle = lin(c, 0, 240, 0, h, '#2f7354', '#184634');
  c.fill();
  ell(c, 470, 420, 380, 90, rad(c, 470, 420, 20, 380, 'rgba(120,200,130,.28)', 'rgba(120,200,130,0)'));
  grassTufts(c, r, 1500, w, h, 262);
  c.lineCap = 'round';
  for (const [width, col] of [[62, 'rgba(30,24,10,.4)'], [48, '#a98a57'], [30, '#c9a46b']] as const) {
    c.beginPath();
    c.moveTo(150, 420);
    c.bezierCurveTo(360, 470, 560, 330, 760, 362);
    c.lineWidth = width;
    c.strokeStyle = col;
    c.stroke();
  }
}

function foreground(c: C) {
  const r = rng(9);
  c.filter = 'blur(2.5px)';
  const leaves = (cx: number, cy: number, a0: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + (r() - 0.5) * 1.5, d = r() * 150;
      ell(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 60 + r() * 50, 14 + r() * 12, r() < 0.5 ? '#03110c' : '#062019', a + (r() - 0.5));
    }
  };
  leaves(-10, -10, 0.7, 16);
  leaves(VIEW.w + 10, -10, 2.4, 12);
  leaves(VIEW.w + 20, VIEW.h + 10, 3.9, 12);
  leaves(-20, VIEW.h + 20, -0.7, 8);
}

type Spec = { w: number; h: number; fy: number; paint: (c: C) => void; ss?: number };
const SPECS: Record<string, Spec> = {
  player: { w: 80, h: 112, fy: 103, paint: (c) => player(c) },
  girl: { w: 80, h: 112, fy: 103, paint: (c) => player(c, true) },
  unicorn: { w: 110, h: 104, fy: 97, paint: (c) => horse(c, ['#ffffff', '#f1eef8', '#b4aed0'], ['#ff8fc7', '#b98cff', '#6fd3ff', '#8ff0c0'], true) },
  pony: { w: 110, h: 104, fy: 97, paint: (c) => horse(c, ['#f3c690', '#c98a4e', '#7a4b20'], ['#fff3d2', '#f0d9a2', '#e0c07c', '#fff3d2'], false) },
  elephant: { w: 110, h: 104, fy: 97, paint: elephant },
  rabbit: { w: 72, h: 104, fy: 97, paint: rabbit },
  deer: { w: 120, h: 128, fy: 119, paint: deer },
  monkey: { w: 88, h: 104, fy: 96, paint: monkey },
  jugnu: { w: 72, h: 60, fy: 30, paint: jugnu },
  lion: { w: 150, h: 150, fy: 140, paint: lion },
  diya: { w: 44, h: 40, fy: 34, paint: diya },
  flame: { w: 28, h: 38, fy: 34, paint: flame },
  wing: { w: 40, h: 56, fy: 53, paint: wing },
  tree0: { w: 220, h: 280, fy: 271, paint: (c) => tree(c, 0) },
  tree1: { w: 220, h: 280, fy: 271, paint: (c) => tree(c, 1) },
  tree2: { w: 220, h: 280, fy: 271, paint: (c) => tree(c, 2) },
  banyan: { w: 460, h: 400, fy: 384, paint: banyan },
  rock: { w: 96, h: 72, fy: 60, paint: rock },
  well: { w: 180, h: 210, fy: 190, paint: well },
  portal: { w: 180, h: 230, fy: 222, paint: portal },
  swirl: { w: 120, h: 120, fy: 60, paint: swirl },
  stone: { w: 84, h: 52, fy: 24, paint: stone },
  lotus: { w: 84, h: 60, fy: 40, paint: lotus },
  marker: { w: 40, h: 48, fy: 40, paint: marker },
  shadow: { w: 128, h: 48, fy: 24, paint: (c) => { c.scale(1, 0.375); ell(c, 64, 64, 64, 64, rad(c, 64, 64, 4, 64, 'rgba(0,8,6,.6)', 'rgba(0,8,6,0)')); } },
  light: { w: 256, h: 256, fy: 128, ss: 1, paint: (c) => ell(c, 128, 128, 128, 128, rad(c, 128, 128, 0, 128, 'rgba(255,255,255,1)', 'rgba(255,255,255,.85)', 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)')) },
  dot: { w: 32, h: 32, fy: 16, ss: 1, paint: (c) => ell(c, 16, 16, 16, 16, rad(c, 16, 16, 0, 16, '#fffbe0', 'rgba(245,207,114,.5)', 'rgba(245,207,114,0)')) },
  shaft: { w: 220, h: 620, fy: 0, ss: 1, paint: (c) => { c.beginPath(); c.moveTo(70, 0); c.lineTo(150, 0); c.lineTo(220, 620); c.lineTo(0, 620); c.closePath(); c.fillStyle = lin(c, 0, 0, 0, 620, 'rgba(200,235,255,.16)', 'rgba(200,235,255,0)'); c.filter = 'blur(6px)'; c.fill(); } },
  vignette: { w: VIEW.w, h: VIEW.h, fy: 0, ss: 1, paint: (c) => { c.fillStyle = rad(c, VIEW.w / 2, VIEW.h / 2, 250, 640, 'rgba(2,8,12,0)', 'rgba(2,8,12,.72)'); c.fillRect(0, 0, VIEW.w, VIEW.h); } },
  foreground: { w: VIEW.w, h: VIEW.h, fy: 0, ss: 1, paint: foreground },
  ground: { w: WORLD.w, h: WORLD.h, fy: 0, ss: 1, paint: ground },
  hubbg: { w: VIEW.w, h: VIEW.h, fy: 0, ss: 1, paint: hubBackdrop },
};

/** Paints a sprite straight onto any 2D canvas with its feet at (x, y). Used by the React story panels. */
export function paintSprite(c: C, key: string, x: number, y: number, scale = 1, flip = false) {
  const s = SPECS[key];
  c.save();
  c.translate(x, y);
  c.scale(flip ? -scale : scale, scale);
  c.translate(-s.w / 2, -s.fy);
  s.paint(c);
  c.restore();
}

function bake(scene: Phaser.Scene, key: string) {
  if (scene.textures.exists(key)) return;
  const s = SPECS[key], ss = s.ss ?? SS;
  const cv = document.createElement('canvas');
  cv.width = s.w * ss;
  cv.height = s.h * ss;
  const c = cv.getContext('2d')!;
  c.scale(ss, ss);
  s.paint(c);
  scene.textures.addCanvas(key, cv);
}

/** Image whose origin sits at the sprite's feet, so depth sorting by y is correct. */
/** Logical size of a sprite, for sizing preview canvases. */
export const spriteSize = (key: string) => ({ w: SPECS[key].w, h: SPECS[key].h, fy: SPECS[key].fy });

export function sprite(scene: Phaser.Scene, key: string, x = 0, y = 0) {
  bake(scene, key);
  const s = SPECS[key];
  return scene.add.image(x, y, key).setOrigin(key === 'ground' || s.fy === 0 ? 0 : 0.5, s.fy / s.h).setScale(1 / (s.ss ?? SS));
}

/** Speech-bubble anchor: a point in the logical view (0..1) to a point on the stage (0..1). They differ when the view is cropped to fill the screen. */
export function anchorOnStage(scene: Phaser.Scene, fx: number, fy: number) {
  const d = scene.scale.displaySize, p = scene.scale.parentSize;
  setAnchor(0.5 + ((fx - 0.5) * d.width) / (p.width || d.width), 0.5 + ((fy - 0.5) * d.height) / (p.height || d.height));
}

/** Phaser built-in glow (WebGL only; the Canvas renderer has no FX, so the object is left as painted). */
export function glow<T extends Phaser.GameObjects.Image | Phaser.GameObjects.Graphics>(obj: T, color = 0xffd27a, strength = 3) {
  // ponytail: glow is one extra GPU pass per object, too heavy for phones, so touch devices skip it. Add a quality setting if some phones can afford it.
  if (!matchMedia('(pointer: coarse)').matches) obj.postFX?.addGlow(color, strength, 0, false, 0.1, 12);
  return obj;
}

/** Prop standing on the ground with a soft contact shadow thrown down-right, away from the light. */
export function prop(scene: Phaser.Scene, key: string, x: number, y: number, shadowW: number) {
  const sh = sprite(scene, 'shadow').setPosition(shadowW * 0.12, 2).setScale(shadowW / 128, shadowW / 150);
  const img = sprite(scene, key);
  return { root: scene.add.container(x, y, [sh, img]).setDepth(y), img };
}

/**
 * Night with real light: a dark layer covers the view and each light source rubs a soft hole in it.
 * Jugnu carries the brightest one, so the firefly visibly lights the way.
 */
export class Dusk {
  private rt: Phaser.GameObjects.RenderTexture;
  private brush: Phaser.GameObjects.Image;

  constructor(private scene: Phaser.Scene, private alpha: number) {
    bake(scene, 'light');
    this.rt = scene.add.renderTexture(0, 0, VIEW.w, VIEW.h).setOrigin(0).setScrollFactor(0).setDepth(5000);
    this.brush = scene.make.image({ key: 'light', add: false });
    sprite(scene, 'foreground').setScrollFactor(0).setDepth(7000);
    sprite(scene, 'vignette').setScrollFactor(0).setDepth(7001);
  }

  begin() {
    this.rt.clear().fill(0x050f1e, this.alpha);
  }

  light(x: number, y: number, radius: number, strength = 1) {
    const cam = this.scene.cameras.main;
    this.brush.setScale(radius / 128).setAlpha(strength);
    this.rt.erase(this.brush, x - cam.scrollX, y - cam.scrollY);
  }
}

/** Drifting fireflies and slanted moonbeams above the darkness: cheap depth and atmosphere. */
export function atmosphere(scene: Phaser.Scene, w: number, h: number) {
  bake(scene, 'dot');
  scene.add
    .particles(0, 0, 'dot', {
      x: { min: 0, max: w }, y: { min: 0, max: h }, lifespan: 5000, frequency: Math.round(140000 / (w * h / 1000)),
      speedX: { min: -14, max: 14 }, speedY: { min: -18, max: 4 }, scale: { start: 0.42, end: 0.1 },
      alpha: { start: 0, end: 0, ease: (t: number) => Math.sin(t * Math.PI) }, blendMode: 'ADD',
    })
    .setDepth(6500);
  for (const [x, rot, sf] of [[w * 0.2, 0.32, 0.7], [w * 0.5, 0.26, 0.6], [w * 0.8, 0.36, 0.75]] as const) {
    const s = sprite(scene, 'shaft', x, -80).setOrigin(0.5, 0).setRotation(rot).setScrollFactor(sf).setBlendMode(Phaser.BlendModes.ADD).setDepth(5200).setAlpha(0.5);
    scene.tweens.add({ targets: s, alpha: 0.95, duration: 3200 + x, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}
