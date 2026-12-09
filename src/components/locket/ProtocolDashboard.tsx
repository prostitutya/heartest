import { TonConnectButton } from "@tonconnect/ui-react";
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
import { useIdentity } from "@/locket/identity-context";

const n2 = (n: number | undefined) => (n ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

export function ProtocolDashboard() {
  const { holding } = useHeartGate();
  const identity = useIdentity();
  const { position, demo } = useLocketProtocol();
  const [tab, setTab] = useState<"lock" | "withdraw">("lock");
  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pb-12 pt-4">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <HeartLocket size={44} intensity={0.3} look={identity.look} soul={identity.identity.soul} seed={identity.identity.seed} quiet={identity.quiet} />
          <p className="truncate font-display text-2xl font-semibold text-heart">Locket Heart</p>
        </div>
        <TonConnectButton />
      </header>
      <IdentityPanel />
      {demo && (
        <p className="rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-center text-xs text-gold">
          Demo vault — lock, claim and withdraw are simulated until the vault contract address is set.
        </p>
      )}
      <section className="glass rounded-3xl p-5">
        <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Your HEART</p>
        <div className="mt-3 grid grid-cols-2 gap-4">
          <div><p className="text-xs text-muted-foreground">Wallet</p><p className="text-2xl font-semibold tabular-nums">{n2(holding?.balance)}</p><p className="text-xs text-muted-foreground">${n2(holding?.usdValue)}</p></div>
          <div><p className="text-xs text-muted-foreground">Locked</p><p className="text-2xl font-semibold tabular-nums text-heart">{n2(position.data?.locked)}</p><p className="text-xs text-muted-foreground">${n2((position.data?.locked ?? 0) * (holding?.priceUsd ?? 0))}</p></div>
        </div>
      </section>
      <ClaimGram />
      <div className="glass grid grid-cols-2 rounded-2xl p-1">
        {(["lock", "withdraw"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("rounded-xl py-2 text-sm font-semibold capitalize transition-colors", tab === t ? "bg-heart text-primary-foreground" : "text-muted-foreground")}>{t}</button>
        ))}
      </div>
      {tab === "lock" ? <LocketLocker /> : <WithdrawLocket />}
      <h2 className="mt-2 font-display text-2xl font-semibold">Protocol</h2>
      <ProtocolStats />
      <p className="mt-4 text-center text-[11px] text-muted-foreground">Lock $LOCKET · earn pure GRAM · withdraw anytime</p>
    </motion.main>
  );
}
