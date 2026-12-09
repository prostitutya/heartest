import { TonConnectButton, useTonConnectUI } from "@tonconnect/ui-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useHeartGate } from "@/hooks/useHeartGate";
import { DEFAULT_MIN_USD } from "@/locket/config";
import { HeartButton } from "./HeartButton";
import { HeartLocket } from "./HeartLocket";
import { SwapPanel } from "./SwapPanel";
import { IdentityPanel } from "./IdentityPanel";
import { useOptionalIdentity } from "@/locket/identity-context";

export interface HeartGateProps {
  /** Minimum $LOCKET holding in USD to enter. Default 5. */
  minUsd?: number;
  /** Rendered once the user has HEART. */
  children: ReactNode;
  headline?: string;
  onPass?: (address: string) => void;
}

/** Drop-in onboarding: wallet connect → $LOCKET balance check → swap → unlock children. */
export function HeartGate({ minUsd = DEFAULT_MIN_USD, children, headline = "We need people with HEART.", onPass }: HeartGateProps) {
  const [tonConnect] = useTonConnectUI();
  const identity = useOptionalIdentity();
  const [mode, setMode] = useState<"intro" | "swap">("intro");
  const [entered, setEntered] = useState(false);
  const gate = useHeartGate(minUsd, mode === "swap" ? 6_000 : undefined);
  const wanted = useRef(false);

  // After connecting from a CTA, route straight to the right step.
  useEffect(() => {
    if (!wanted.current) return;
    if (gate.status === "passed") {
      wanted.current = false;
      toast.success("Welcome, you have HEART ♥");
      setTimeout(() => { setEntered(true); onPass?.(gate.address); }, 1400);
    } else if (gate.status === "insufficient") {
      wanted.current = false;
      setMode("swap");
    } else if (gate.status === "error") {
      wanted.current = false;
      toast.error("Couldn't read your balance. Try again in a moment.");
    }
  }, [gate.status, gate.address, onPass]);

  const go = (target: "pump" | "check") => {
    wanted.current = true;
    if (gate.status === "disconnected") return void tonConnect.openModal();
    if (target === "pump" && gate.status !== "passed") setMode("swap");
    void gate.refresh();
  };

  if (entered) return <>{children}</>;
  const passed = gate.status === "passed";

  return (
    <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col items-center px-6 pb-10 pt-4 text-center">
      <div className="flex w-full items-center justify-between gap-3"><p className="font-display text-xl font-semibold text-gold">Locket Heart</p><TonConnectButton /></div>
      {identity && <IdentityPanel />}

      <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className={mode === "swap" ? "mt-2" : "mt-1"}>
        <HeartLocket size={mode === "swap" ? 170 : 260} intensity={mode === "swap" ? 0.9 : 0.5} unlocked={passed} look={identity?.look ?? "heart"} soul={identity?.identity.soul ?? "rose"} seed={identity?.identity.seed ?? 0} quiet={identity?.quiet ?? false} />
      </motion.div>

      <AnimatePresence mode="wait">
        {passed ? (
          <motion.div key="pass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <h1 className="font-display text-5xl font-semibold text-heart">Welcome, you have HEART.</h1>
            <p className="mt-3 text-muted-foreground">
              {gate.holding?.balance.toLocaleString(undefined, { maximumFractionDigits: 2 })} $LOCKET · ${gate.holding?.usdValue.toFixed(2)}
            </p>
            <HeartButton className="mt-8" onClick={() => { setEntered(true); onPass?.(gate.address); }}>Enter the Locket ♥</HeartButton>
          </motion.div>
        ) : mode === "intro" ? (
          <motion.div key="intro" exit={{ opacity: 0, y: -10 }} className="mt-4 flex w-full flex-col items-center">
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="font-display text-5xl font-semibold leading-[1.05] text-heart">{headline}</motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
              className="mt-5 text-[15px] leading-relaxed text-muted-foreground">
              If you don't hold any <span className="text-gold">$LOCKET</span>… The only way to enter is to{" "}
              <span className="font-semibold text-foreground">Pump my HEART</span>. Swap anything for at least{" "}
              <span className="text-gold">${minUsd}</span> into $LOCKET.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className="mt-8 grid w-full gap-3">
              <HeartButton onClick={() => go("pump")} className="py-5 text-lg">Pump my HEART ♥</HeartButton>
              <HeartButton variant="ghost" onClick={() => go("check")} loading={gate.status === "checking" && wanted.current}>
                I already have HEART
              </HeartButton>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div key="swap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex w-full flex-col items-center gap-4">
            <h2 className="font-display text-4xl font-semibold text-heart">Pump my HEART</h2>
            {gate.status === "disconnected" ? (
              <HeartButton onClick={() => tonConnect.openModal()}>Connect wallet</HeartButton>
            ) : (
              <SwapPanel minUsd={minUsd} currentUsd={gate.holding?.usdValue ?? 0}
                checking={gate.status === "checking"} onCheck={() => { wanted.current = true; void gate.refresh(); }} />
            )}
            <button onClick={() => setMode("intro")} className="text-sm text-muted-foreground underline-offset-4 hover:underline">Back</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
