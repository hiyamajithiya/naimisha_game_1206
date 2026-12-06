import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Variants,
} from "framer-motion";
import "./naimisha-logo.css";

/**
 * Naimisha animated logo — original, code-drawn (no external art).
 * Jugnu the firefly flies in, leaves a dotted trail of light and
 * illuminates the story tree inside a temple-style arch.
 * Respects prefers-reduced-motion (renders the final state instantly).
 */

const ARCH = "M120 272 V158 C120 104 168 78 200 40 C232 78 280 104 280 158 V272";
const OUTER_ARCH = "M106 272 V156 C106 96 160 66 200 22 C240 66 294 96 294 156 V272";
const FLIGHT = "M-30 70 C40 0 95 40 80 120 S150 250 230 200 S330 70 250 60 S190 85 200 100";
const REST = { x: 200, y: 100 };
const FLIGHT_START = 1.6;
const FLIGHT_DUR = 2.2;
const ARRIVE = FLIGHT_START + FLIGHT_DUR - 0.25;

const PETAL_S = "M0 0 C-10 -14 -10 -30 0 -40 C10 -30 10 -14 0 0Z";
const PETAL_M = "M0 0 C-11 -15 -11 -34 0 -46 C11 -34 11 -15 0 0Z";
const PETAL_L = "M0 0 C-12 -16 -12 -38 0 -52 C12 -38 12 -16 0 0Z";

/* ---------------- variants ---------------- */
const fade: Variants = {
  hidden: { opacity: 0 },
  show: (d: number = 0) => ({ opacity: 1, transition: { delay: d, duration: 0.6 } }),
};

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: (d: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: { delay: d, duration: 1.3, ease: "easeInOut", opacity: { delay: d, duration: 0.01 } },
  }),
};

const grow: Variants = {
  hidden: { scale: 0 },
  show: (d: number = 0) => ({
    scale: 1,
    transition: { delay: d, type: "spring", stiffness: 140, damping: 12 },
  }),
};

type PetalCustom = { d: number; r: number };
const petal: Variants = {
  hidden: ({ r }: PetalCustom) => ({ scale: 0, rotate: r }),
  show: ({ d, r }: PetalCustom) => ({
    scale: 1,
    rotate: r,
    transition: { delay: d, type: "spring", stiffness: 260, damping: 13 },
  }),
};

const halo: Variants = {
  hidden: { opacity: 0, scale: 0.2 },
  show: { opacity: [0.9, 0], scale: [0.2, 2.6], transition: { delay: ARRIVE, duration: 1.1, ease: "easeOut" } },
};

type SparkCustom = { x: number; y: number };
const spark: Variants = {
  hidden: { opacity: 0, x: 0, y: 0, scale: 0.3 },
  show: ({ x, y }: SparkCustom) => ({
    opacity: [0, 1, 0],
    x: [0, x],
    y: [0, y],
    scale: [0.3, 1],
    transition: { delay: ARRIVE + 0.05, duration: 1, ease: "easeOut" },
  }),
};

const letter: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.7, backgroundPosition: "100% 0%" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    backgroundPosition: "0% 0%",
    transition: {
      delay: 3.7 + i * 0.08,
      type: "spring",
      stiffness: 380,
      damping: 14,
      backgroundPosition: { delay: 5.4, duration: 1.4, ease: "easeInOut" },
    },
  }),
};

const tagline: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 0.92, y: 0, transition: { delay: 4.8, duration: 0.8, ease: "easeOut" } },
};

const SPARKS: (SparkCustom & { r: number })[] = [
  { x: -34, y: -20, r: 3 },
  { x: 34, y: -22, r: 2.5 },
  { x: -40, y: 14, r: 2 },
  { x: 38, y: 16, r: 3 },
  { x: 0, y: -42, r: 2 },
  { x: -18, y: 34, r: 2.2 },
  { x: 20, y: 34, r: 2.2 },
];

const STARS = [
  [40, 190, 1.6, 0.3],
  [355, 120, 1.8, 1.1],
  [330, 250, 1.3, 2],
  [70, 40, 1.4, 0.8],
  [300, 20, 1.2, 1.6],
  [25, 280, 1.5, 2.4],
] as const;


export type NaimishaLogoProps = {
  tagline?: string;
  /** Brand name in the current language. */
  name?: string;
  /** Called when the child taps Jugnu. */
  onJugnuTap?: () => void;
};

export function NaimishaLogo({ tagline: taglineText = "Where curiosity lights the way", name: NAME = "Naimisha", onJugnuTap }: NaimishaLogoProps) {
  // Split by grapheme, not code unit, so Devanagari and Gujarati letters keep their vowel signs.
  const letters = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(NAME)].map((s) => s.segment);
  const reduced = useReducedMotion() ?? false;
  const flightRef = useRef<SVGPathElement>(null);

  // 0 → 1 progress along the flight path drives Jugnu's position AND the trail reveal.
  const progress = useMotionValue(reduced ? 1 : 0);
  const pointAt = (p: number) => {
    const el = flightRef.current;
    if (!el) return REST;
    return el.getPointAtLength(el.getTotalLength() * p);
  };
  const jx = useTransform(progress, (p) => pointAt(p).x);
  const jy = useTransform(progress, (p) => pointAt(p).y);
  const jOpacity = useTransform(progress, [0, 0.01], [0, 1]);

  useEffect(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    progress.set(0);
    const controls = animate(progress, 1, {
      delay: FLIGHT_START,
      duration: FLIGHT_DUR,
      ease: [0.45, 0, 0.55, 1],
    });
    return () => controls.stop();
  }, [reduced, progress]);

  const loop = !reduced; // idle loops only when motion is allowed

  return (
    <motion.div className="nl-root" initial={reduced ? false : "hidden"} animate="show">
      <svg className="nl-emblem" viewBox="0 0 400 330" role="img" aria-labelledby="nl-title">
        <title id="nl-title">Naimisha logo: Jugnu the firefly lights a sacred forest arch</title>
        <defs>
          <radialGradient id="nl-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFF6CF" />
            <stop offset=".35" stopColor="#F5CF72" stopOpacity=".75" />
            <stop offset="1" stopColor="#F5CF72" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nl-arch" cx="50%" cy="38%" r="60%">
            <stop offset="0" stopColor="#2a5d4b" />
            <stop offset="1" stopColor="#143229" />
          </radialGradient>
          <linearGradient id="nl-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFE7A3" />
            <stop offset="1" stopColor="#D9A441" />
          </linearGradient>
          <clipPath id="nl-clip">
            <path d={`${ARCH} Z`} />
          </clipPath>
          <mask id="nl-trail-mask">
            <motion.path d={FLIGHT} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" style={{ pathLength: progress }} />
          </mask>
        </defs>

        {/* invisible measuring path for Jugnu's flight */}
        <path ref={flightRef} d={FLIGHT} fill="none" stroke="none" />

        {/* twinkling specks */}
        <g fill="#FFF3D6">
          {STARS.map(([cx, cy, r, delay]) => (
            <motion.circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r={r}
              initial={{ opacity: 0.4 }}
              animate={loop ? { opacity: [0.15, 0.9, 0.15] } : { opacity: 0.5 }}
              transition={{ duration: 3, delay, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </g>

        {/* arch interior */}
        <motion.path d={`${ARCH} Z`} fill="url(#nl-arch)" variants={fade} custom={0.4} />

        <g clipPath="url(#nl-clip)">
          {/* bloom of light once Jugnu arrives */}
          <motion.circle cx={200} cy={130} r={110} fill="url(#nl-glow)" variants={fade} custom={ARRIVE} style={{ opacity: 0 }} />

          {/* story tree */}
          <motion.g variants={grow} custom={0.8} style={{ originX: 0.5, originY: 1 }}>
            <path d="M193 272 C195 240 192 215 186 196 L214 196 C208 215 205 240 207 272 Z" fill="#7A4A2A" stroke="#4B2C18" strokeWidth={2} />
            <path d="M200 205 C190 196 176 192 166 196 M200 205 C212 194 226 192 236 197" stroke="#4B2C18" strokeWidth={4} fill="none" strokeLinecap="round" />
            <circle cx={160} cy={178} r={34} fill="#2F6B4F" stroke="#1d4a36" strokeWidth={2.5} />
            <circle cx={240} cy={178} r={34} fill="#2F6B4F" stroke="#1d4a36" strokeWidth={2.5} />
            <circle cx={200} cy={158} r={40} fill="#3F8A62" stroke="#1d4a36" strokeWidth={2.5} />
            {/* Gond-inspired dot & dash decoration (inspired by, not authentic Gond art) */}
            <g fill="#FFF3D6" opacity={0.85}>
              {[
                [182, 140], [194, 134], [206, 134], [218, 140], [176, 156], [224, 156],
                [140, 172], [150, 186], [162, 196], [260, 172], [250, 186], [238, 196],
              ].map(([cx, cy]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.1} />
              ))}
            </g>
            <g stroke="#F5CF72" strokeWidth={2.4} strokeLinecap="round" opacity={0.9}>
              <path d="M188 168 l6 -6 M200 172 v-9 M212 168 l-6 -6" />
              <path d="M148 168 l5 4 M268 168 l-5 4" />
            </g>
          </motion.g>

          {/* banyan aerial roots */}
          <g stroke="#5a3a22" strokeWidth={1.8} fill="none" strokeLinecap="round">
            {[
              "M140 206 C138 225 141 245 139 262",
              "M152 210 C153 230 150 244 152 258",
              "M248 210 C247 230 250 244 248 258",
              "M260 206 C262 225 259 245 261 262",
            ].map((d) => (
              <motion.path key={d} d={d} variants={draw} custom={1.5} />
            ))}
          </g>

          {/* ground */}
          <motion.path d="M110 262 Q200 250 290 262 V280 H110 Z" fill="#2F6B4F" variants={fade} custom={0.9} />
        </g>

        {/* arch frame */}
        <motion.path d={ARCH} fill="none" stroke="url(#nl-gold)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" variants={draw} custom={0} />
        <motion.path d={OUTER_ARCH} fill="none" stroke="#F5CF72" strokeWidth={4} strokeLinecap="round" strokeDasharray="0 11" variants={fade} custom={1.1} />
        <motion.g variants={fade} custom={1.2}>
          <circle cx={200} cy={12} r={5} fill="#F5CF72" />
          <path d="M200 0 v-6" stroke="#F5CF72" strokeWidth={3} strokeLinecap="round" />
        </motion.g>

        {/* lotus base */}
        <g transform="translate(200 284)">
          {[
            { d: PETAL_S, c: { d: 1.65, r: -58 }, fill: "#E8B9A0" },
            { d: PETAL_S, c: { d: 1.65, r: 58 }, fill: "#E8B9A0" },
            { d: PETAL_M, c: { d: 1.55, r: -28 }, fill: "#F3CDB6" },
            { d: PETAL_M, c: { d: 1.55, r: 28 }, fill: "#F3CDB6" },
            { d: PETAL_L, c: { d: 1.45, r: 0 }, fill: "#FFF3D6" },
          ].map((p, i) => (
            <motion.path
              key={i}
              d={p.d}
              fill={p.fill}
              stroke="#D9713C"
              strokeWidth={2}
              variants={petal}
              custom={p.c}
              style={{ originX: 0.5, originY: 1 }}
            />
          ))}
        </g>
        <motion.path d="M92 290 Q200 306 308 290" fill="none" stroke="#F5CF72" strokeWidth={4} strokeLinecap="round" variants={draw} custom={0.25} />

        {/* dotted light trail, revealed by the progress-driven mask, then fades */}
        <motion.g
          mask="url(#nl-trail-mask)"
          initial={{ opacity: reduced ? 0 : 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: ARRIVE + 0.6, duration: 1, ease: "easeIn" }}
        >
          <path d={FLIGHT} fill="none" stroke="#F5CF72" strokeWidth={3} strokeLinecap="round" strokeDasharray="0 9" />
        </motion.g>

        {/* arrival burst */}
        <g transform={`translate(${REST.x} ${REST.y})`}>
          <motion.circle r={22} fill="none" stroke="#FFF3D6" strokeWidth={2} variants={halo} />
          <g fill="#F5CF72">
            {SPARKS.map((s, i) => (
              <motion.circle key={i} r={s.r} variants={spark} custom={s} />
            ))}
          </g>
        </g>

        {/* Jugnu */}
        <motion.g style={{ x: jx, y: jy, opacity: jOpacity }}>
          <motion.g
            className="nl-jugnu"
            animate={loop ? { y: [0, -5, 0] } : undefined}
            transition={{ delay: FLIGHT_START + FLIGHT_DUR, duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.85, rotate: -12 }}
            onTap={onJugnuTap}
            role="button"
            aria-label="Jugnu the firefly"
          >
            <motion.circle
              r={26}
              fill="url(#nl-glow)"
              animate={loop ? { scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] } : undefined}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.ellipse
              cx={-9} cy={-9} rx={9} ry={6}
              fill="#FFF3D6" fillOpacity={0.7} stroke="#FFF3D6" strokeWidth={1}
              style={{ originX: 1, originY: 0.8 }}
              animate={loop ? { rotate: [0, -22] } : undefined}
              transition={{ duration: 0.16, repeat: Infinity, repeatType: "mirror" }}
            />
            <motion.ellipse
              cx={9} cy={-9} rx={9} ry={6}
              fill="#FFF3D6" fillOpacity={0.7} stroke="#FFF3D6" strokeWidth={1}
              style={{ originX: 0, originY: 0.8 }}
              animate={loop ? { rotate: [0, 22] } : undefined}
              transition={{ duration: 0.16, repeat: Infinity, repeatType: "mirror" }}
            />
            <ellipse cx={0} cy={2} rx={10} ry={12} fill="#F5CF72" stroke="#B8862E" strokeWidth={1.6} />
            <path d="M-7 6 Q0 10 7 6" stroke="#D9A441" strokeWidth={1.6} fill="none" strokeLinecap="round" />
            <path d="M-3 -9 q-3 -6 -7 -7 M3 -9 q3 -6 7 -7" stroke="#4B2C18" strokeWidth={1.4} fill="none" strokeLinecap="round" />
            <circle cx={-4} cy={-1} r={3.6} fill="#1E2A26" />
            <circle cx={4} cy={-1} r={3.6} fill="#1E2A26" />
            <circle cx={-3} cy={-2.4} r={1.3} fill="#fff" />
            <circle cx={5} cy={-2.4} r={1.3} fill="#fff" />
            <path d="M-2 4 q2 2 4 0" stroke="#1E2A26" strokeWidth={1.2} fill="none" strokeLinecap="round" />
          </motion.g>
        </motion.g>
      </svg>

      <h1 className="nl-wordmark" aria-label={NAME}>
        {letters.map((ch, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            variants={letter}
            custom={i}
            whileHover={{ y: -10, transition: { type: "spring", stiffness: 500, damping: 10 } }}
          >
            {ch}
          </motion.span>
        ))}
      </h1>
      <motion.p className="nl-tagline" variants={tagline}>
        {taglineText}
      </motion.p>
    </motion.div>
  );
}

export default NaimishaLogo;
