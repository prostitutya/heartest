import { useServerFn } from "@tanstack/react-start";
import { checkTelegramLaunch } from "@/locket/telegram.functions";
import { LayoutGroup, motion } from "framer-motion";
import { useCallback, useEffect, useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { X, ArrowLeft, Code2, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { HeartReactorContext, type HeartDock } from "@/locket/reactor-context";
import { HeartGate } from "./HeartGate";
import { HeartReactorTrigger } from "./HeartReactorTrigger";
import { ProtocolDashboard } from "./ProtocolDashboard";
import { IntegrationKit } from "./IntegrationKit";
import { DEFAULT_MIN_USD } from "@/locket/config";
import { useHeartGate } from "@/hooks/useHeartGate";

export interface HeartCoreProps {
  children: ReactNode;
  minUsd?: number;
  dock?: HeartDock;
  /** CSS length; reserve the host's bottom navigation height when opting into floating. */
  bottomOffset?: string;
  requireTelegram?: boolean;
  /** Registered HTTPS t.me Mini App URL. Omit until registered. */
  telegramUrl?: string;
}

/** Browser-only integration shell. Does not authenticate Telegram or wallet ownership. */
export function HeartCore({ children, minUsd = DEFAULT_MIN_USD, dock = "inline", bottomOffset = "1rem", requireTelegram = false, telegramUrl }: HeartCoreProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState<"reactor" | "integrate">("reactor");
  const gate = useHeartGate(minUsd, 15_000);
  const show = useCallback((isPreview = false, view: "reactor" | "integrate" = "reactor") => { setPreview(isPreview); setTab(view); setOpen(true); }, []);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => { if (!preview && gate.status !== "passed") setOpen(false); }, [gate.status, preview]);
  const value = useMemo(() => ({ open, preview, minUsd, show, close }), [open, preview, minUsd, show, close]);
  const telegram = (window as Window & { Telegram?: { WebApp?: { initData?: string } } }).Telegram?.WebApp;
  const telegramPresent = Boolean(telegram?.initData);
  const verifyLaunch = useServerFn(checkTelegramLaunch);
  const [verification, setVerification] = useState<"checking" | "verified" | "rejected" | "unconfigured">("checking");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!requireTelegram) return;
    let cancelled = false;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    setVerification("checking");
    if (!telegram?.initData) { setVerification("rejected"); return; }
    void verifyLaunch({ data: { initData: telegram.initData } }).then((result) => {
      if (cancelled) return;
      setVerification(result.status);
      if (result.status === "verified") expiry = setTimeout(() => setVerification("rejected"), Math.max(0, result.expiresAt * 1000 - Date.now()));
    }).catch(() => { if (!cancelled) setVerification("rejected"); });
    return () => { cancelled = true; if (expiry) clearTimeout(expiry); };
  }, [requireTelegram, telegram?.initData, verifyLaunch, attempt]);
  let safeTelegramUrl: string | undefined;
  try {
    const url = new URL(telegramUrl ?? "");
    if (url.protocol === "https:" && url.hostname === "t.me" && !url.username && !url.password) safeTelegramUrl = url.href;
  } catch { /* Unconfigured link stays absent, never invented. */ }

  if (requireTelegram && (!telegramPresent || verification !== "verified")) return <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-5 px-6 text-center"><h1 className="font-display text-4xl text-heart">Locket Heart</h1><p className="text-muted-foreground">{verification === "checking" && telegramPresent ? "Checking Telegram launch…" : verification === "unconfigured" ? "Telegram verification is not configured." : "Open or relaunch this Mini App in Telegram."}</p>{safeTelegramUrl ? <Button asChild><a href={safeTelegramUrl}>Open in Telegram</a></Button> : <p className="text-xs text-gold">The owner has not configured a Telegram launch link yet.</p>}<p className="text-xs text-muted-foreground">Signed launch check only. Wallet ownership and protected content still require independent authorization.</p><Button variant="outline" disabled={verification === "checking" && telegramPresent} onClick={() => setAttempt((value) => value + 1)}>Retry verification</Button></main>;

  return <HeartReactorContext.Provider value={value}>
    <LayoutGroup id={id}>
      <HeartGate minUsd={minUsd}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>{children}</motion.div>
        {dock !== "inline" && <div className={`heart-dock ${dock === "bottom-left" ? "heart-dock-left" : "heart-dock-right"}`} style={{ "--heart-host-bottom": bottomOffset } as CSSProperties}><HeartReactorTrigger /></div>}
      </HeartGate>
      <Drawer open={open} onOpenChange={setOpen} shouldScaleBackground={false}>
        <DrawerContent className="reactor-sheet mx-auto max-h-[92dvh] max-w-2xl">
          <DrawerHeader className="relative px-5 pb-3 pr-16 text-left">
            <DrawerTitle className="font-display text-3xl text-heart">Heart Reactor</DrawerTitle>
            <DrawerDescription>{preview ? "Reactor preview · no host access granted" : "Your $LOCKET position & pure GRAM rewards"}</DrawerDescription>
            <Button variant="ghost" size="icon" onClick={close} className="absolute right-4 top-4" aria-label="Close Heart Reactor"><X /></Button>
          </DrawerHeader>
          <div id={`${id}-${tab}-panel`}  className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-8 pt-4">
            {tab === "reactor" ? <>
              <ProtocolDashboard embedded minUsd={minUsd} />
              <Button variant="outline" className="mt-5 w-full" onClick={() => setTab("integrate")}><Code2 />Integrate HEART in your App<ArrowUpRight /></Button>
            </> : <><Button variant="ghost" className="mb-4" onClick={() => setTab("reactor")}><ArrowLeft />Back to lock & claim</Button><IntegrationKit dock={dock} /></>}
          </div>
        </DrawerContent>
      </Drawer>
    </LayoutGroup>
  </HeartReactorContext.Provider>;
}