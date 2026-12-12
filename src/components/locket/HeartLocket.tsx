import { motion, useReducedMotion } from "framer-motion";
import { useId, useMemo } from "react";
import type { Look, Soul } from "@/locket/identity";

const HEART = "M100 178 C40 135 8 100 8 62 C8 32 32 10 60 10 C78 10 92 20 100 34 C108 20 122 10 140 10 C168 10 192 32 192 62 C192 100 160 135 100 178 Z";
const rand = (i: number) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };
export interface HeartLocketProps {
  size?: number;
  intensity?: number;
  unlocked?: boolean;
  look?: Look;
  soul?: Soul;
  seed?: number;
  animated?: boolean;
  quiet?: boolean;
}

/** One locket, five hand-drawn crests. All materials inherit semantic theme tokens. */
export function HeartLocket({ size = 300, intensity = 0.5, unlocked = false, look = "heart", soul = "rose", seed = 0, animated = true, quiet = false }: HeartLocketProps) {
  const reducedMotion = useReducedMotion();
  const reduce = reducedMotion || quiet || !animated;
  const id = useId().replace(/:/g, "");
  const paint = (name: string) => `url(#${id}-${name})`;
  const beat = reduce ? {} : { scale: [1, 1.06, 0.99, 1.03, 1] };
  const beatT = { duration: 1.5 - intensity * 0.45, repeat: Infinity, ease: "easeInOut" as const, times: [0, 0.14, 0.28, 0.42, 1] };
  const sparks = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ a: rand(i + seed % 997) * 360, r: 0.42 + rand(i + 50) * 0.18, s: 2 + rand(i + 99) * 3, d: 12 + rand(i + 7) * 14 })), [seed]);
  return (
    <div className="locket-art relative mx-auto max-w-full select-none" style={{ width: size, height: size }} data-locket-look={look} data-locket-soul={soul} aria-hidden="true">
      {size > 100 && <>
        <motion.div className="locket-aura absolute inset-[-12%]" animate={reduce ? {} : { opacity: [0.6, 0.95, 0.6], scale: [0.97, 1.05, 0.97] }} transition={beatT} />
        <motion.div className="locket-rays absolute inset-[-10%] opacity-30" animate={reduce ? {} : { rotate: 360 }} transition={{ duration: 90, repeat: Infinity, ease: "linear" }} />
        {!reduce && sparks.map((spark, i) => <motion.span key={i} className="locket-spark absolute left-1/2 top-1/2 text-gold"
          style={{ width: spark.s, height: spark.s }}
          initial={{ x: Math.cos(spark.a * Math.PI / 180) * size * spark.r, y: Math.sin(spark.a * Math.PI / 180) * size * spark.r }}
          animate={{ x: [0, 120, 240, 360].map((d) => Math.cos((spark.a + d) * Math.PI / 180) * size * spark.r), y: [0, 120, 240, 360].map((d) => Math.sin((spark.a + d) * Math.PI / 180) * size * spark.r), opacity: [0.2, 0.9, 0.4, 0.2] }}
          transition={{ duration: spark.d, repeat: Infinity, ease: "linear" }} />)}
      </>}
      <motion.svg viewBox="-30 -20 260 230" className="absolute inset-0 h-full w-full overflow-visible" animate={beat} transition={beatT}>
        <defs>
          <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--metal-light)" /><stop offset="0.35" stopColor="var(--gold)" /><stop offset="0.7" stopColor="var(--gold-deep)" /><stop offset="1" stopColor="var(--metal-light)" /></linearGradient>
          <radialGradient id={`${id}-gem`} cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="var(--gem-light)" /><stop offset="0.3" stopColor="var(--primary-glow)" /><stop offset="0.75" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--gem-deep)" /></radialGradient>
          <linearGradient id={`${id}-shine`} x1="0" x2="1"><stop offset="0" stopColor="var(--shine)" stopOpacity="0" /><stop offset="0.5" stopColor="var(--shine)" stopOpacity="0.75" /><stop offset="1" stopColor="var(--shine)" stopOpacity="0" /></linearGradient>
          <linearGradient id={`${id}-wing`} x1="1" x2="0"><stop offset="0" stopColor="var(--gem-light)" /><stop offset="1" stopColor="var(--primary-glow)" stopOpacity="0.3" /></linearGradient>
          <clipPath id={`${id}-inner`}><path d={HEART} transform="translate(100 94) scale(0.74) translate(-100 -94)" /></clipPath>
          <filter id={`${id}-soft`}><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        {look === "prism" && <g fill="none" stroke="var(--gold)" strokeWidth="0.8" opacity="0.65"><path d="M100 -10 L223 91 L100 201 L-23 91 Z" /><path d="M100 0 L212 91 L100 190 L-12 91 Z" strokeDasharray="2 6" /></g>}
        {look === "feline" && <g fill="var(--primary-glow)" stroke="var(--gold)" strokeWidth="1.5"><path d="M35 38 L31 5 L66 24Z M165 38 L169 5 L134 24Z" /></g>}
        {look === "rebel" && <g fill="none" stroke="var(--primary-glow)" strokeWidth="3"><path d="M8 15 H-12 V80 M192 15 H212 V80 M65 179 L100 197 L135 179" /><path d="M-15 97 l14 -8 M201 89 l14 8" stroke="var(--gold)" /></g>}
        {(look === "heart" || look === "utya") && [1, -1].map((dir) => <motion.g key={dir} style={{ originX: dir === 1 ? "190px" : "10px", originY: "70px" }} animate={reduce ? {} : { rotate: [0, dir * -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <g transform={dir === 1 ? "" : "translate(200 0) scale(-1 1)"}>{[0, 1, 2].map((k) => <path key={k} d={`M180 ${60 + k * 14} q ${32 - k * 4} ${-30 + k * 6} ${50 - k * 10} ${-22 + k * 14} q -20 ${14 + k * 2} -50 ${30 - k * 4} Z`} fill={paint("wing")} stroke="var(--gold)" strokeOpacity="0.5" strokeWidth="0.8" />)}</g>
        </motion.g>)}
        <path d={HEART} fill="var(--primary)" filter={paint("soft")} opacity="0.6" />
        <path d={HEART} fill={paint("gold")} stroke="var(--metal-light)" strokeWidth="1.5" />
        <path d={HEART} transform="translate(100 94) scale(0.86) translate(-100 -94)" fill="none" stroke="var(--gold-deep)" strokeWidth="2" strokeDasharray={look === "rebel" ? "10 5" : "1 5"} strokeLinecap="round" />
        <path d={HEART} transform="translate(100 94) scale(0.74) translate(-100 -94)" fill={paint("gem")} />
        <g clipPath={paint("inner")}>
          <path d="M100 40 L60 90 L100 160 L140 90 Z" fill="var(--shine)" opacity={look === "prism" ? "0.22" : "0.08"} />
          <path d="M40 60 L100 90 L160 60" stroke="var(--shine)" strokeOpacity="0.15" fill="none" />
          <ellipse cx="72" cy="58" rx="22" ry="12" fill="var(--shine)" opacity="0.4" transform="rotate(-30 72 58)" />
          {!reduce && <motion.rect y="-20" width="40" height="240" fill={paint("shine")} transform="rotate(20)" initial={{ x: -120 }} animate={{ x: [-120, 260] }} transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }} />}
        </g>
        <g transform="translate(100 92)" fill={paint("gold")} stroke="var(--metal-light)" strokeWidth="0.8">
          {look === "heart" && <><path d="M-14 -16 a20 20 0 1 0 22 26 a16 16 0 1 1 -22 -26 Z" /><path d="M10 -18 l3 7 7 1 -5 5 1.5 7 -6.5 -3.5 -6.5 3.5 1.5 -7 -5 -5 7 -1 Z" /></>}
          {look === "rebel" && <><ellipse cx="-16" cy="-12" rx="6" ry="9" transform="rotate(-22 -16 -12)" /><ellipse cx="-3" cy="-19" rx="5" ry="8" /><ellipse cx="10" cy="-17" rx="5" ry="8" /><ellipse cx="20" cy="-6" rx="5" ry="8" transform="rotate(25 20 -6)" /><path d="M-17 10 Q-8 -13 6 -3 Q24 6 17 17 Q8 22 0 16 Q-18 24 -17 10Z" /></>}
          {look === "utya" && <><path d="M-23 3 Q-7 9 1 -3 Q-2 -17 8 -21 Q25 -22 24 -7 L33 -3 L22 2 Q21 24 -5 24 Q-25 23 -23 3 Z" /><circle cx="15" cy="-12" r="2.2" fill="var(--gem-deep)" stroke="none" /><path d="M-10 9 Q1 3 8 11 Q2 18 -8 16" fill="none" stroke="var(--gold-deep)" strokeWidth="2" /></>}
          {look === "feline" && <><path d="M-24 -4 L-22 -23 L-8 -13 H8 L22 -23 L24 -4 Q26 22 0 22 Q-26 22 -24 -4Z" /><ellipse cx="-10" cy="0" rx="5" ry="6" fill="var(--gem-deep)" /><ellipse cx="10" cy="0" rx="5" ry="6" fill="var(--gem-deep)" /><path d="M-3 10 H3 L0 13Z M-9 11 L-23 8 M9 11 L23 8" fill="none" stroke="var(--gold-deep)" strokeWidth="1.5" /></>}
          {look === "prism" && <><path d="M-24 -8 L-13 -22 H13 L24 -8 L0 24 Z" /><path d="M-24 -8 H24 M-13 -22 L-7 -8 L0 24 L7 -8 L13 -22 M-7 -8 H7" fill="none" stroke="var(--gold-deep)" strokeWidth="1.3" /></>}
        </g>
        <circle cx="100" cy="22" r="7" fill="none" stroke={paint("gold")} strokeWidth="3.5" />
        {unlocked && !reduce && <motion.path d={HEART} fill="none" stroke="var(--gold)" strokeWidth="3" initial={{ scale: 1, opacity: 1 }} animate={{ scale: 1.4, opacity: 0 }} transition={{ duration: 1.4, repeat: Infinity }} style={{ originX: "100px", originY: "94px" }} />}
      </motion.svg>
    </div>
  );
}
