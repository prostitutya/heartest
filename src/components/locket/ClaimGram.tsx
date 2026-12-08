import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useLocketProtocol } from "@/hooks/useLocketProtocol";
import { HeartButton } from "./HeartButton";

export function ClaimGram() {
  const { claim, position } = useLocketProtocol();
  const pending = position.data?.pendingGram ?? 0;
  const onClaim = async () => {
    try { await claim.mutateAsync(); toast.success("GRAM claimed ✨"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Claim cancelled"); }
  };
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-5">
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-gold/20 blur-3xl" />
      <div className="flex items-center gap-2 text-sm font-medium"><Sparkles className="size-4 text-gold" />Pending GRAM</div>
      <motion.p key={pending.toFixed(4)} initial={{ opacity: 0.6 }} animate={{ opacity: 1 }} className="mt-3 font-display text-5xl font-semibold text-gold tabular-nums">
        {pending.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}
      </motion.p>
      <p className="text-xs text-muted-foreground">Claimed so far: {(position.data?.claimedGram ?? 0).toFixed(4)} GRAM</p>
      <HeartButton className="mt-4" onClick={onClaim} loading={claim.isPending} disabled={pending <= 0}>Claim GRAM</HeartButton>
    </div>
  );
}
