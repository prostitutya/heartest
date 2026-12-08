import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";

const HEART = "M100 178 C 40 135 8 100 8 62 C 8 32 32 10 60 10 C 78 10 92 20 100 34 C 108 20 122 10 140 10 C 168 10 192 32 192 62 C 192 100 160 135 100 178 Z";

/** Deterministic pseudo-random so SSR and client agree. */
const rand = (i: number) => {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

export interface HeartLocketProps {
  size?: number;
  /** 0..1 — boosts glow, e.g. while the user is pumping. */
  intensity?: number;
  unlocked?: boolean;
}

/** Sailor-Moon-style magical heart locket: gold frame, crescent, wings, heartbeat, sparkles. */
export function HeartLocket({ size = 300, intensity = 0.5, unlocked = false }: HeartLocketProps) {
  const reduce = useReducedMotion();
  const beat = reduce ? {} : { scale: [1, 1.08, 0.98, 1.05, 1] };
  const beatT = { duration: 1.25 - intensity * 0.45, repeat: Infinity, ease: "easeInOut" as const, times: [0, 0.14, 0.28, 0.42, 1] };
  const orbs = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    a: rand(i) * 360, r: 0.42 + rand(i + 50) * 0.22, s: 2 + rand(i + 99) * 4, d: 6 + rand(i + 7) * 8, gold: i % 3 === 0,
  })), []);

  return (
    <div className="relative mx-auto select-none" style={{ width: size, height: size }} aria-hidden>
      {/* aura */}
      <motion.div
        className="absolute inset-[-18%] rounded-full blur-3xl"
        style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--primary) 60%, transparent), color-mix(in oklab, var(--gold) 18%, transparent) 45%, transparent 70%)" }}
        animate={reduce ? {} : { opacity: [0.55 + intensity * 0.3, 0.95, 0.55 + intensity * 0.3], scale: [0.95, 1.08, 0.95] }}
        transition={beatT}
      />
      {/* rotating light rays */}
      <motion.div
        className="absolute inset-[-10%] opacity-40"
        style={{ background: "repeating-conic-gradient(from 0deg, color-mix(in oklab, var(--gold) 35%, transparent) 0deg 2deg, transparent 2deg 15deg)", maskImage: "radial-gradient(circle, black 20%, transparent 68%)" }}
        animate={reduce ? {} : { rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
      {/* orbiting sparkles */}
      {orbs.map((o, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/2 rounded-full"
          style={{
            width: o.s, height: o.s,
            background: o.gold ? "var(--gold)" : "var(--primary-glow)",
            boxShadow: `0 0 ${o.s * 3}px ${o.gold ? "var(--gold)" : "var(--primary-glow)"}`,
          }}
          initial={{ x: Math.cos((o.a * Math.PI) / 180) * size * o.r, y: Math.sin((o.a * Math.PI) / 180) * size * o.r }}
          animate={reduce ? {} : {
            x: [0, 120, 240, 360].map((d) => Math.cos(((o.a + d) * Math.PI) / 180) * size * o.r),
            y: [0, 120, 240, 360].map((d) => Math.sin(((o.a + d) * Math.PI) / 180) * size * o.r - 10),
            opacity: [0.2, 1, 0.4, 0.2],
          }}
          transition={{ duration: o.d * 2, repeat: Infinity, ease: "linear" }}
        />
      ))}

      <motion.svg viewBox="-30 -20 260 230" className="absolute inset-0 h-full w-full overflow-visible" animate={beat} transition={beatT}>
        <defs>
          <linearGradient id="lk-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="oklch(0.95 0.08 95)" />
            <stop offset="0.35" stopColor="var(--gold)" />
            <stop offset="0.7" stopColor="var(--gold-deep)" />
            <stop offset="1" stopColor="oklch(0.9 0.1 90)" />
          </linearGradient>
          <radialGradient id="lk-gem" cx="0.38" cy="0.3" r="0.8">
            <stop offset="0" stopColor="oklch(0.95 0.06 350)" />
            <stop offset="0.3" stopColor="var(--primary-glow)" />
            <stop offset="0.75" stopColor="var(--primary)" />
            <stop offset="1" stopColor="oklch(0.38 0.17 5)" />
          </radialGradient>
          <linearGradient id="lk-shine" x1="0" x2="1">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.5" stopColor="white" stopOpacity="0.75" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lk-wing" x1="1" x2="0">
            <stop offset="0" stopColor="oklch(0.98 0.02 350)" />
            <stop offset="1" stopColor="oklch(0.85 0.08 350)" stopOpacity="0.3" />
          </linearGradient>
          <clipPath id="lk-inner"><path d={HEART} transform="translate(100 94) scale(0.74) translate(-100 -94)" /></clipPath>
          <filter id="lk-soft"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>

        {/* wings */}
        {[1, -1].map((dir) => (
          <motion.g key={dir} style={{ originX: dir === 1 ? "190px" : "10px", originY: "70px" }}
            animate={reduce ? {} : { rotate: [0, dir * -8, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}>
            <g transform={dir === 1 ? "" : "translate(200 0) scale(-1 1)"}>
              {[0, 1, 2].map((k) => (
                <path key={k} d={`M180 ${60 + k * 14} q ${32 - k * 4} ${-30 + k * 6} ${50 - k * 10} ${-22 + k * 14} q -20 ${14 + k * 2} -50 ${30 - k * 4} Z`}
                  fill="url(#lk-wing)" stroke="var(--gold)" strokeOpacity="0.5" strokeWidth="0.8" />
              ))}
            </g>
          </motion.g>
        ))}

        {/* back glow */}
        <path d={HEART} fill="var(--primary)" filter="url(#lk-soft)" opacity="0.7" />
        {/* gold frame */}
        <path d={HEART} fill="url(#lk-gold)" stroke="oklch(0.98 0.05 95)" strokeWidth="1.5" />
        <path d={HEART} transform="translate(100 94) scale(0.86) translate(-100 -94)" fill="none" stroke="var(--gold-deep)" strokeWidth="2" strokeDasharray="1 5" strokeLinecap="round" />
        {/* gem */}
        <path d={HEART} transform="translate(100 94) scale(0.74) translate(-100 -94)" fill="url(#lk-gem)" />
        <g clipPath="url(#lk-inner)">
          {/* facets */}
          <path d="M100 40 L60 90 L100 160 L140 90 Z" fill="white" opacity="0.08" />
          <path d="M40 60 L100 90 L160 60" stroke="white" strokeOpacity="0.15" fill="none" />
          <ellipse cx="72" cy="58" rx="22" ry="12" fill="white" opacity="0.45" transform="rotate(-30 72 58)" />
          {/* shine sweep */}
          <motion.rect y="-20" width="40" height="240" fill="url(#lk-shine)" transform="rotate(20)"
            initial={{ x: -120 }} animate={reduce ? {} : { x: [-120, 260] }}
            transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 2.4, ease: "easeInOut" }} />
        </g>
        {/* crescent moon + star */}
        <g transform="translate(100 92)">
          <path d="M-14 -16 a 20 20 0 1 0 22 26 a 16 16 0 1 1 -22 -26 Z" fill="url(#lk-gold)" stroke="oklch(0.98 0.05 95)" strokeWidth="0.8" />
          <motion.path d="M10 -18 l3 7 7 1 -5 5 1.5 7 -6.5 -3.5 -6.5 3.5 1.5 -7 -5 -5 7 -1 Z" fill="oklch(0.98 0.06 95)"
            animate={reduce ? {} : { opacity: [0.6, 1, 0.6], scale: [0.9, 1.15, 0.9] }}
            transition={{ duration: 1.6, repeat: Infinity }} style={{ originX: "13px", originY: "-10px" }} />
        </g>
        {/* top bail */}
        <circle cx="100" cy="22" r="7" fill="none" stroke="url(#lk-gold)" strokeWidth="3.5" />
        {/* unlocked burst */}
        {unlocked && (
          <motion.path d={HEART} fill="none" stroke="var(--gold)" strokeWidth="3"
            initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 1.2, repeat: Infinity }} style={{ originX: "100px", originY: "94px" }} />
        )}
      </motion.svg>
    </div>
  );
}
