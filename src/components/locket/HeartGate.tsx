import { useTonConnectUI } from "@tonconnect/ui-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useHeartGate } from "@/hooks/useHeartGate";
import { DEFAULT_MIN_USD } from "@/locket/config";
import { GiftWallet } from "./GiftWallet";
import { heartHaptic } from "@/locket/haptics";
import { HeartButton } from "./HeartButton";
import { HeartLocket } from "./HeartLocket";
import { SwapPanel } from "./SwapPanel";
import { IdentityPanel } from "./IdentityPanel";
import { useOptionalIdentity } from "@/locket/identity-context";
import { useOptionalHeartReactor } from "@/locket/reactor-context";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ShieldCheck, Heart, Sparkles, ArrowRight, Coins } from "lucide-react";

export interface HeartGateProps {
  /** Minimum $LOCKET holding in USD to enter. Default 5. */
  minUsd?: number;
  /** Rendered once the user has HEART. */
  children: ReactNode;
  headline?: string;
  onPass?: (address: string) => void;
}

/** Drop-in onboarding: wallet connect → $LOCKET balance check → swap → unlock children. */
export function HeartGate({ minUsd = DEFAULT_MIN_USD, children, headline = "NO HEART. NO ENTRY.", onPass }: HeartGateProps) {
  const [tonConnect] = useTonConnectUI();
  const identity = useOptionalIdentity();
  const reactor = useOptionalHeartReactor();
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"intro" | "swap">("intro");
  const [enteredAddress, setEnteredAddress] = useState<string | null>(null);
  const gate = useHeartGate(minUsd, mode === "swap" ? 6_000 : 15_000);
  const wanted = useRef(false);
  const canEnter = gate.status === "passed" && Boolean(gate.address);
  const enter = () => {
    if (!canEnter) return;
    setEnteredAddress(gate.address);
    onPass?.(gate.address);
  };

  // Revoke the host immediately on disconnect, account switch or failed balance check.
  useEffect(() => {
    if (gate.status !== "passed" || enteredAddress !== gate.address) setEnteredAddress(null);
  }, [gate.status, gate.address, enteredAddress]);

  // After connecting from a CTA, route straight to the right step.
  useEffect(() => {
    if (!wanted.current) return undefined;
    if (gate.status === "passed") {
      toast.success("Welcome, you have HEART ♥");
      const timer = setTimeout(() => {
        wanted.current = false;
        setEnteredAddress(gate.address);
        onPass?.(gate.address);
      }, reduced || identity?.quiet ? 200 : 1200);
      return () => clearTimeout(timer);
    } else if (gate.status === "insufficient") {
      wanted.current = false;
      setMode("swap");
    } else if (gate.status === "error") {
      wanted.current = false;
      toast.error("Couldn't read your balance. Try again in a moment.");
    }
    return undefined;
  }, [gate.status, gate.address, onPass, reduced, identity?.quiet]);

  const go = (target: "pump" | "check") => {
    heartHaptic(Boolean(identity?.haptics && !identity.quiet));
    wanted.current = true;
    if (gate.status === "disconnected") return void tonConnect.openModal();
    if (target === "pump" && gate.status !== "passed") setMode("swap");
    void gate.refresh();
  };

  if (enteredAddress === gate.address && canEnter) return <>{children}</>;
  const passed = gate.status === "passed";

  return (
    <main className="heart-gate relative z-10 isolate min-h-dvh overflow-hidden">
      <div className="gate-ribbon gate-ribbon-left" aria-hidden="true" />
      <div className="gate-ribbon gate-ribbon-right" aria-hidden="true" />
      <div className="gate-ribbon gate-ribbon-bottom" aria-hidden="true" />
      <header className="gate-nav relative z-10 mx-auto flex w-[calc(100%-32px)] max-w-5xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5"><Heart className="size-5 shrink-0 fill-primary text-primary" /><p className="text-base font-semibold">locket<span className="text-primary-glow">.heart</span></p></div>
        <GiftWallet />
      </header>
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 pb-8 text-center">
        <p className="gate-eyebrow mt-8 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em]"><span className="gate-live-dot" />TON · THE HEART PROTOCOL</p>
        <div className="gate-art-stage relative mt-1 flex w-full items-center justify-center">
          <span className="gate-sticker gate-sticker-one"><Sparkles className="size-4 text-gold" />Your heart. Your signature.</span>
          <span className="gate-sticker gate-sticker-two"><Coins className="size-4 text-primary-glow" />$LOCKET → GRAM</span>
          <motion.div {...(reactor ? { layoutId: "heart-core-locket" } : {})} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0 : 1.1, ease: [0.16, 1, 0.3, 1] }}>
            <HeartLocket size={mode === "swap" ? 180 : 280} intensity={mode === "swap" ? 0.9 : 0.5} unlocked={passed} look={identity?.look ?? "heart"} soul={identity?.identity.soul ?? "rose"} seed={identity?.identity.seed ?? 0} quiet={identity?.quiet ?? false} />
          </motion.div>
        </div>
        <AnimatePresence mode="wait">
          {passed ? (
            <motion.div key="pass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="gate-content">
              <h1 className="gate-headline">Welcome,<br /><span className="text-primary-glow">you have HEART.</span></h1>
              <p className="mt-4 text-muted-foreground">{gate.holding?.balance.toLocaleString(undefined, { maximumFractionDigits: 2 })} $LOCKET · ${gate.holding?.usdValue.toFixed(2)}</p>
              <HeartButton className="mt-6" onClick={enter}>Enter with HEART<ArrowRight className="size-4" /></HeartButton>
            </motion.div>
          ) : mode === "intro" ? (
            <motion.div key="intro" exit={{ opacity: 0, y: -10 }} className="gate-content flex flex-col items-center">
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 0.3 }} className="gate-headline">{headline === "NO HEART. NO ENTRY." ? <>NO HEART.<br /><span className="gate-heart-word">NO ENTRY.</span></> : headline}</motion.h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0 : 0.5 }} className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Prove you have a heart. Hold at least <span className="font-semibold text-gold">${minUsd}</span> of <span className="font-semibold text-foreground">$LOCKET</span> to enter.<br />No $LOCKET yet? Swap anything. Join the heart.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 0.7 }} className="mt-6 grid w-full max-w-sm gap-3">
                <HeartButton onClick={() => go("pump")}>Pump My Heart (${minUsd})<Heart className="size-4 fill-current" /><ArrowUpRight className="size-4" /></HeartButton>
                <HeartButton variant="ghost" onClick={() => go("check")} loading={gate.status === "checking" && wanted.current}>I Have A Heart ($LOCKET)<ArrowRight className="size-4" /></HeartButton>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div key="swap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="gate-content flex flex-col items-center gap-4">
              <h2 className="font-display text-4xl font-semibold">Pump my <span className="text-primary-glow">HEART</span></h2>
              {gate.status === "disconnected" ? <HeartButton onClick={() => tonConnect.openModal()}>Connect wallet</HeartButton> : <SwapPanel minUsd={minUsd} currentUsd={gate.holding?.usdValue ?? 0} checking={gate.status === "checking"} onCheck={() => { wanted.current = true; void gate.refresh(); }} />}
              <Button variant="link" onClick={() => setMode("intro")} className="text-sm text-muted-foreground">Back</Button>
            </motion.div>
          )}
        </AnimatePresence>
        {gate.status === "error" && <p role="alert" className="mt-4 max-w-sm text-sm text-destructive">Could not verify mainnet $LOCKET holdings. Reconnect a mainnet wallet or retry.</p>}
        <div className="mt-5 w-full max-w-sm">{identity && <IdentityPanel />}</div>
        <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground"><ShieldCheck className="size-3" />Wallet holding gate · client-side onboarding</p>
        {reactor && <Button variant="ghost" onClick={() => reactor.show(true)} className="mt-2 text-xs text-muted-foreground">Preview the reactor<ArrowUpRight className="size-3" /></Button>}
      </div>
      <footer className="gate-footer relative z-10 mx-auto flex max-w-5xl items-center justify-between gap-3 border-t border-border px-6 py-5 text-[10px] text-muted-foreground"><span>A LITTLE HEART. A WHOLE NEW WORLD.</span>{reactor ? <Button variant="ghost" className="h-auto whitespace-normal px-2 py-2 text-right text-xs text-gold" onClick={() => reactor.show(true, "integrate")}>Build with HEART<br />Lovable · Cursor · Windsurf<ArrowUpRight className="size-4 shrink-0" /></Button> : <span>POWERED BY $LOCKET</span>}</footer>
    </main>
  );
}
