/** Original inline SVG art. No external images. */

export const LampIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M12 2c2 3 3 4.5 3 6.5a3 3 0 0 1-6 0C9 6.5 10 5 12 2z" fill="#F5CF72" stroke="#1E2A26" strokeWidth="1.2" />
    <path d="M3 13h18c0 4-4 7-9 7s-9-3-9-7z" fill="#D9713C" stroke="#1E2A26" strokeWidth="1.2" />
  </svg>
);

export const GearIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="#1E2A26">
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <rect key={a} x="10" y="1.2" width="4" height="6" rx="1.1" transform={`rotate(${a} 12 12)`} />
    ))}
    <circle cx="12" cy="12" r="7.2" />
    <circle cx="12" cy="12" r="3" fill="#FFF3D6" />
  </svg>
);

export const SoundIcon = ({ off }: { off: boolean }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#1E2A26" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#1E2A26" />
    <path d={off ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11'} />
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
