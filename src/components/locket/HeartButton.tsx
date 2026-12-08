import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props { children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost"; disabled?: boolean; loading?: boolean; className?: string; type?: "button" | "submit" }

export function HeartButton({ children, onClick, variant = "primary", disabled, loading, className, type = "button" }: Props) {
  return (
    <motion.button type={type} onClick={onClick} disabled={disabled || loading}
      whileTap={{ scale: 0.96 }} whileHover={{ scale: 1.02 }}
      className={cn(
        "relative w-full overflow-hidden rounded-2xl px-6 py-4 text-base font-semibold tracking-wide transition-opacity disabled:opacity-50",
        variant === "primary" ? "bg-heart text-primary-foreground shadow-glow" : "glass text-foreground",
        className,
      )}>
      {variant === "primary" && (
        <motion.span aria-hidden className="absolute inset-y-0 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-primary-foreground/40 to-transparent"
          initial={{ left: "-40%" }} animate={{ left: "140%" }} transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2 }} />
      )}
      <span className="relative flex items-center justify-center gap-2">
        {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
        {children}
      </span>
    </motion.button>
  );
}
