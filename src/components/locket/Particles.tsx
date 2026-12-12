import { motion, useReducedMotion } from "framer-motion";
import { useIdentity } from "@/locket/identity-context";

const rand = (i: number) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
const DOTS = Array.from({ length: 36 }, (_, i) => ({ l: rand(i) * 100, s: 1 + rand(i + 3) * 3, d: 10 + rand(i + 9) * 14, delay: rand(i + 21) * 12, heart: i % 6 === 0 }));

/** Rising embers and tiny hearts behind the whole app. */
export function Particles() {
  const reduce = useReducedMotion();
  const { look, quiet } = useIdentity();
  if (reduce || quiet) return null;
  const glyph = { heart: "♥", rebel: "✦", utya: "◌", feline: "✧", prism: "◇" }[look];
  return (
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden" aria-hidden>
      {DOTS.map((p, i) => (
        <motion.span key={i} className="absolute bottom-[-20px]" style={{ left: `${p.l}%` }}
          initial={{ y: 0, opacity: 0 }} animate={{ y: "-110vh", opacity: [0, 0.9, 0] }}
          transition={{ duration: p.d, delay: p.delay, repeat: Infinity, ease: "linear" }}>
          {p.heart
            ? <span className="text-xs text-primary-glow opacity-70">{glyph}</span>
            : <span className="block rounded-full bg-gold" style={{ width: p.s, height: p.s, boxShadow: "0 0 8px var(--gold)" }} />}
        </motion.span>
      ))}
    </div>
  );
}
