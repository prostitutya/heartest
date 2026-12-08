import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ExternalLink, RefreshCw } from "lucide-react";
import { LOCKET_JETTON } from "@/locket/config";
import { tonForUsd } from "@/locket/gate";
import { fetchUsdRates } from "@/locket/tonapi";
import { HeartButton } from "./HeartButton";

export interface SwapPanelProps { minUsd: number; currentUsd: number; onCheck: () => void; checking: boolean }

export const swapUrl = (tonAmount: number) =>
  `https://swap.coffee/dex?ft=TON&st=${LOCKET_JETTON}${tonAmount > 0 ? `&fa=${tonAmount}` : ""}`;

function openExternal(url: string) {
  const tg = (window as { Telegram?: { WebApp?: { openLink?: (u: string) => void } } }).Telegram?.WebApp;
  if (tg?.openLink) tg.openLink(url);
  else window.open(url, "_blank", "noopener");
}

/** Swap anything → $LOCKET through swap.coffee's aggregator, pre-filled for the missing USD amount. */
export function SwapPanel({ minUsd, currentUsd, onCheck, checking }: SwapPanelProps) {
  const rates = useQuery({ queryKey: ["locket-rates"], queryFn: fetchUsdRates, staleTime: 60_000 });
  const missing = Math.max(minUsd - currentUsd, 0);
  const ton = tonForUsd(missing, rates.data?.ton ?? 0);
  const locketOut = rates.data?.locket ? missing / rates.data.locket : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="glass w-full rounded-3xl p-5 text-left">
      <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Your pump ticket</p>
      <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">You pay</p>
          <p className="truncate text-2xl font-semibold">{ton ? `${ton} TON` : "Any token"}</p>
        </div>
        <span className="text-2xl text-primary-glow">→</span>
      </div>
      <div className="mt-2">
        <p className="text-sm text-muted-foreground">You receive ≈</p>
        <p className="text-2xl font-semibold text-heart">
          {locketOut ? `${Math.ceil(locketOut).toLocaleString()} $LOCKET` : "$LOCKET"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Missing {`$${missing.toFixed(2)}`} of the {`$${minUsd}`} minimum · best route via swap.coffee
        </p>
      </div>
      <div className="mt-5 grid gap-3">
        <HeartButton onClick={() => openExternal(swapUrl(ton))}>
          Swap on swap.coffee <ExternalLink className="size-4" />
        </HeartButton>
        <HeartButton variant="ghost" onClick={onCheck} loading={checking}>
          <RefreshCw className="size-4" /> I swapped — check my HEART
        </HeartButton>
      </div>
      <p className="mt-3 text-center text-[11px] text-muted-foreground">We re-check your balance every few seconds while this is open.</p>
    </motion.div>
  );
}
