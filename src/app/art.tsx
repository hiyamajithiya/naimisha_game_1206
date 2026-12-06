/** Original inline SVG art. No external images. */

export const LampIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M12 2c2 3 3 4.5 3 6.5a3 3 0 0 1-6 0C9 6.5 10 5 12 2z" fill="#F5CF72" stroke="#1E2A26" strokeWidth="1.2" />
    <path d="M3 13h18c0 4-4 7-9 7s-9-3-9-7z" fill="#D9713C" stroke="#1E2A26" strokeWidth="1.2" />
  </svg>
);

export const GearIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#1E2A26" strokeWidth="2.2" strokeLinecap="round">
    <circle cx="12" cy="12" r="3.4" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
  </svg>
);

const lotus = (cx: number, cy: number, s: number) =>
  [-64, -32, 0, 32, 64].map((a) => (
    <ellipse key={a} cx={cx} cy={cy - 9 * s} rx={4.5 * s} ry={11 * s} transform={`rotate(${a} ${cx} ${cy})`} fill="#FFF3D6" stroke="#8a3f1c" strokeWidth="1.2" />
  ));

export const BadgeArt = () => (
  <svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true">
    <path d="M30 58l-8 32 14-7 6 11 6-30zM66 58l8 32-14-7-6 11-6-30z" fill="#D9713C" stroke="#1E2A26" strokeWidth="1.5" />
    <circle cx="48" cy="40" r="32" fill="#F5CF72" stroke="#1E2A26" strokeWidth="2" />
    <circle cx="48" cy="40" r="25" fill="none" stroke="#b8923a" strokeWidth="1.5" strokeDasharray="2 4" />
    {lotus(48, 50, 1.5)}
  </svg>
);

export const WellArt = () => (
  <svg viewBox="0 0 96 96" width="96" height="96" aria-hidden="true">
    <path d="M20 22h56l-6-12H26z" fill="#8a3f1c" stroke="#1E2A26" strokeWidth="1.5" />
    <path d="M26 22v30M70 22v30" stroke="#6b4a2a" strokeWidth="4" />
    <path d="M16 52v24c0 14 64 14 64 0V52z" fill="#8D8F8A" stroke="#1E2A26" strokeWidth="2" />
    <ellipse cx="48" cy="52" rx="32" ry="11" fill="#B9BBB5" stroke="#1E2A26" strokeWidth="2" />
    <ellipse cx="48" cy="52" rx="23" ry="7" fill="#183B32" />
    <path d="M48 46l1.8 4 4.2 .4-3.2 2.8 1 4.2-3.8-2.3-3.8 2.3 1-4.2-3.2-2.8 4.2-.4z" fill="#F5CF72" />
  </svg>
);

const STARS = [[30, 30], [90, 60], [150, 22], [210, 48], [262, 18], [300, 70], [420, 30], [455, 80], [60, 95], [180, 88]];

/** Calm night scene for the resolution: well, banyan, moon and its reflection. No lion, no harm shown. */
export const NightArt = () => (
  <svg className="night" viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="480" height="200" fill="#0d2230" />
    {STARS.map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" fill="#FFF3D6" opacity=".8" />
    ))}
    <circle cx="350" cy="46" r="24" fill="#FFF3D6" />
    <circle cx="350" cy="46" r="38" fill="#FFF3D6" opacity=".12" />
    <path d="M0 150q240-30 480 0v50H0z" fill="#10291f" />
    <g fill="#081a14">
      <rect x="78" y="70" width="34" height="90" rx="10" />
      <circle cx="50" cy="62" r="40" />
      <circle cx="140" cy="62" r="40" />
      <circle cx="95" cy="40" r="46" />
      <path d="M40 96v44M56 100v36M132 100v38M150 96v42" stroke="#081a14" strokeWidth="3" />
    </g>
    <path d="M250 132v30c0 12 80 12 80 0v-30z" fill="#6f716d" />
    <ellipse cx="290" cy="132" rx="40" ry="12" fill="#B9BBB5" />
    <ellipse cx="290" cy="132" rx="30" ry="8" fill="#0b1d2a" />
    <circle cx="290" cy="132" r="5" fill="#FFF3D6" opacity=".9" />
    <path d="M246 100h88l-12-18h-64z" fill="#3a2a1a" />
    <path d="M258 100v32M322 100v32" stroke="#3a2a1a" strokeWidth="5" />
  </svg>
);
