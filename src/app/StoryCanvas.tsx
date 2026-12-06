import { useEffect, useRef } from 'react';
import { paintSprite } from '../game/sprites';

const W = 960, H = 540, SS = 2;
type C = CanvasRenderingContext2D;

function backdrop(c: C) {
  const sky = c.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#070f2a');
  sky.addColorStop(0.6, '#123a52');
  sky.addColorStop(1, '#2a6a5c');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(255,243,214,${0.3 + ((i * 37) % 70) / 100})`;
    c.beginPath();
    c.arc((i * 211) % W, (i * 97) % 260, 0.6 + (i % 3) * 0.5, 0, 7);
    c.fill();
  }
  const halo = c.createRadialGradient(780, 90, 20, 780, 90, 150);
  halo.addColorStop(0, 'rgba(255,243,214,.4)');
  halo.addColorStop(1, 'rgba(255,243,214,0)');
  c.fillStyle = halo;
  c.fillRect(600, -80, 360, 360);
  c.fillStyle = '#fbf3da';
  c.beginPath();
  c.arc(780, 90, 34, 0, 7);
  c.fill();
  c.fillStyle = '#0f3a30';
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 10) c.lineTo(x, 300 + Math.sin(x * 0.013) * 22 + Math.sin(x * 0.05) * 6);
  c.lineTo(W, H);
  c.fill();
  const ground = c.createLinearGradient(0, 330, 0, H);
  ground.addColorStop(0, '#2c6d4f');
  ground.addColorStop(1, '#143c2c');
  c.fillStyle = ground;
  c.beginPath();
  c.ellipse(W / 2, 640, 900, 310, 0, 0, 7);
  c.fill();
}

/** What the lion sees in the well: his own face in the water. Shown as a round inset, calm and non-graphic. */
function reflectionInset(c: C) {
  c.save();
  c.beginPath();
  c.arc(250, 190, 120, 0, 7);
  c.clip();
  const water = c.createRadialGradient(250, 190, 10, 250, 190, 120);
  water.addColorStop(0, '#2b8496');
  water.addColorStop(1, '#06222e');
  c.fillStyle = water;
  c.fillRect(120, 60, 260, 260);
  c.globalAlpha = 0.85;
  paintSprite(c, 'lion', 236, 400, 2.3);
  c.globalAlpha = 1;
  c.fillStyle = 'rgba(30,120,150,.38)';
  c.fillRect(120, 60, 260, 260);
  c.strokeStyle = 'rgba(220,245,250,.5)';
  c.lineWidth = 2;
  for (const r of [50, 82, 108]) {
    c.beginPath();
    c.ellipse(250, 200, r, r * 0.42, 0, 0.3, 2.6);
    c.stroke();
  }
  c.restore();
  c.beginPath();
  c.arc(250, 190, 120, 0, 7);
  c.lineWidth = 6;
  c.strokeStyle = '#f5cf72';
  c.stroke();
}

/** One illustration per story panel, built from the same painters as the game sprites. */
function paint(c: C, panel: number) {
  backdrop(c);
  paintSprite(c, 'banyan', 800, 410, 0.8);
  paintSprite(c, 'well', 610, 440, 1.15);
  const shadow = (x: number, y: number, s: number) => paintSprite(c, 'shadow', x, y, s);
  if (panel < 2) {
    shadow(250, 452, 2);
    paintSprite(c, 'lion', 250, 450, 1.7);
    shadow(panel === 0 ? 470 : 420, 462, 0.7);
    paintSprite(c, 'rabbit', panel === 0 ? 470 : 420, 460, 0.95, true);
  } else if (panel === 2) {
    shadow(380, 462, 1.9);
    paintSprite(c, 'lion', 380, 460, 1.55);
    shadow(730, 470, 0.7);
    paintSprite(c, 'rabbit', 730, 468, 0.95, true);
  } else if (panel === 3) {
    shadow(490, 462, 1.9);
    paintSprite(c, 'lion', 490, 460, 1.55);
    shadow(760, 470, 0.7);
    paintSprite(c, 'rabbit', 760, 468, 0.95, true);
    reflectionInset(c);
  } else {
    c.fillStyle = 'rgba(255,243,214,.85)';
    c.beginPath();
    c.ellipse(610, 383, 12, 4, 0, 0, 7);
    c.fill();
    shadow(300, 470, 1.4);
    paintSprite(c, 'deer', 300, 468, 1.3);
    shadow(440, 480, 0.7);
    paintSprite(c, 'rabbit', 440, 478, 1);
    shadow(170, 486, 1);
    paintSprite(c, 'monkey', 170, 484, 1.15);
    for (let i = 0; i < 16; i++) paintSprite(c, 'dot', 80 + ((i * 173) % 800), 150 + ((i * 89) % 260), 0.5 + (i % 3) * 0.2);
  }
  const vig = c.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 620);
  vig.addColorStop(0, 'rgba(2,8,12,0)');
  vig.addColorStop(1, 'rgba(2,8,12,.7)');
  c.fillStyle = vig;
  c.fillRect(0, 0, W, H);
}

export function StoryCanvas({ panel }: { panel: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    c.setTransform(SS, 0, 0, SS, 0, 0);
    paint(c, panel);
  }, [panel]);
  return <canvas ref={ref} className="night" width={W * SS} height={H * SS} aria-hidden="true" />;
}
