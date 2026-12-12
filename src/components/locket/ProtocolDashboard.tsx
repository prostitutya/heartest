import { GiftWallet } from "./GiftWallet";
import { motion } from "framer-motion";
import { useState } from "react";
import { useHeartGate } from "@/hooks/useHeartGate";
import { useLocketProtocol } from "@/hooks/useLocketProtocol";
import { cn } from "@/lib/utils";
import { ClaimGram } from "./ClaimGram";
import { HeartLocket } from "./HeartLocket";
import { LocketLocker } from "./LocketLocker";
import { ProtocolStats } from "./ProtocolStats";
import { WithdrawLocket } from "./WithdrawLocket";
import { IdentityPanel } from "./IdentityPanel";
import { Button } from "@/components/ui/button";
import { EcosystemStats } from "./EcosystemStats";
import { DEFAULT_MIN_USD, LOCKET_VAULT } from "@/locket/config";
import { useOptionalIdentity } from "@/locket/identity-context";

const n2 = (n: number | undefined) => n === undefined ? "—" : n.toLocaleString(undefined, { maximumFractionDigits: 2 });

export function ProtocolDashboard({ embedded = false, minUsd = DEFAULT_MIN_USD }: { embedded?: boolean; minUsd?: number }) {
  const { holding, status, address } = useHeartGate(minUsd);
  const identity = useOptionalIdentity();
  const { position, stats, demo } = useLocketProtocol();
  const [tab, setTab] = useState<"lock" | "withdraw">("lock");
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={cn("relative z-10 mx-auto flex w-full flex-col gap-4", !embedded && "min-h-dvh max-w-md px-4 pb-12 pt-4")}>
      {!embedded && <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <HeartLocket size={44} intensity={0.3} look={identity?.look ?? "heart"} soul={identity?.identity.soul ?? "rose"} seed={identity?.identity.seed ?? 0} quiet={identity?.quiet ?? false} />
          <p className="truncate font-display text-2xl font-semibold text-heart">Locket Heart</p>
        </div>
        <GiftWallet />
      </header>}
      {embedded && <div className="flex justify-end"><GiftWallet /></div>}
      {identity && <IdentityPanel />}
      {demo && (
        <p className="rounded-md border border-gold/30 bg-gold/10 px-3 py-2 text-center text-xs leading-relaxed text-gold">
          Demo vault · balances, rewards and protocol totals are simulated. Wallet holdings are read separately from TON. No lock, claim or withdrawal sends funds.
        </p>
      )}
      {!demo && <p role="status" className="text-xs text-gold">Live vault integration is not ready. Transactions are disabled.</p>}
      <section className="border-y border-border py-4">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Your HEART</p>
        <div className="mt-3 grid grid-cols-2 gap-4">
          <div><p className="text-xs text-muted-foreground">Wallet · $LOCKET</p><p className="text-2xl font-semibold tabular-nums">{n2(holding?.balance)}</p><p className="text-xs text-muted-foreground">{holding ? `$${n2(holding.usdValue)}` : "Not connected"}</p></div>
          <div><p className="text-xs text-muted-foreground">{demo ? "Simulated locked" : "Locked"}</p><p className="text-2xl font-semibold tabular-nums text-heart">{n2(position.data?.locked)}</p><p className="text-xs text-muted-foreground">{position.data && holding ? `$${n2(position.data.locked * holding.priceUsd)}` : "—"}</p></div>
        </div>
      </section>
      <ClaimGram />
      <div className="grid grid-cols-2 gap-2" aria-label="Position actions">
        {(["lock", "withdraw"] as const).map((t) => (
          <Button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} variant={tab === t ? "default" : "outline"} className="capitalize">{t}</Button>
        ))}
      </div>
      {tab === "lock" ? <LocketLocker /> : <WithdrawLocket />}
      <h2 className="mt-2 font-display text-2xl font-semibold">Protocol</h2>
      <ProtocolStats />
      <EcosystemStats />
      <section className="border-t border-border pt-4 text-xs"><h2 className="mb-3 text-sm font-semibold">Connection & data</h2><dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2"><dt className="text-muted-foreground">Network</dt><dd>TON mainnet</dd><dt className="text-muted-foreground">Holding gate</dt><dd>{status === "passed" ? `At least $${minUsd} · checked` : status === "disconnected" ? "Wallet not connected" : status === "error" ? "Check unavailable" : status === "checking" ? "Checking…" : `Below $${minUsd}`}</dd><dt className="text-muted-foreground">Wallet</dt><dd className="break-all">{address || "—"}</dd><dt className="text-muted-foreground">Vault</dt><dd className="break-all">{LOCKET_VAULT || "Not deployed · demo"}</dd><dt className="text-muted-foreground">Protocol source</dt><dd>{demo ? "Local simulation" : "Not connected"}</dd><dt className="text-muted-foreground">Last read</dt><dd>{stats.dataUpdatedAt ? new Date(stats.dataUpdatedAt).toLocaleTimeString() : "—"}</dd></dl></section>
      <p className="mt-4 text-center text-[11px] text-muted-foreground">Lock $LOCKET · earn pure GRAM · withdraw anytime</p>
    </motion.div>
  );
}
