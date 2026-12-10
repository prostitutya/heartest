import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useHeartReactor } from "@/locket/reactor-context";
import { useOptionalIdentity } from "@/locket/identity-context";
import { HeartLocket } from "./HeartLocket";

/** Inline is the zero-overlap default: the host chooses a real layout slot. */
export function HeartReactorTrigger({ className, label = false }: { className?: string; label?: boolean }) {
  const reactor = useHeartReactor();
  const identity = useOptionalIdentity();
  return <Button variant="ghost" onClick={() => reactor.show()} aria-label="Open Heart Reactor" aria-haspopup="dialog" aria-expanded={reactor.open} title="Heart Reactor" className={`reactor-trigger h-12 shrink-0 gap-1 px-1 ${className ?? ""}`}>
    <motion.span layoutId="heart-core-locket" transition={{ type: "spring", stiffness: 220, damping: 30 }} className="block size-11">
      <HeartLocket size={44} intensity={0.35} look={identity?.look ?? "heart"} soul={identity?.identity.soul ?? "rose"} seed={identity?.identity.seed ?? 0} quiet={identity?.quiet ?? false} />
    </motion.span>
    {label && <span className="pr-2 text-xs font-semibold text-foreground">HEART</span>}
  </Button>;
}