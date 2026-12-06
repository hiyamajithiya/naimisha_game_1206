import { useRef, useState } from 'react';
import { input } from '../game/input';

/** Virtual joystick. Writes to the shared input object; releases cleanly on pointer cancel or lost capture. */
export function Joystick() {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const move = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect();
    let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    let y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    if (len < 0.18) x = y = 0; // dead zone, avoids accidental drift
    input.joyX = x;
    input.joyY = y;
    setKnob({ x, y });
  };
  const end = () => {
    input.joyX = input.joyY = 0;
    setKnob({ x: 0, y: 0 });
  };
  return (
    <div
      ref={base}
      className="joy"
      aria-hidden="true"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      <div className="knob" style={{ transform: `translate(${knob.x * 38}%, ${knob.y * 38}%)` }} />
    </div>
  );
}
