import { useState } from "react";
import { Blocks, Code2, Check, Copy, ExternalLink, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { HeartReactorTrigger } from "./HeartReactorTrigger";
import { IntegrationKit } from "./IntegrationKit";
import { LOCKET_JETTON } from "@/locket/config";

/** A functioning integration workspace stands in for the developer's host Mini App. */
export function HeartStudio() {
  const [view, setView] = useState<"workspace" | "integrate">("workspace");
  const [copied, setCopied] = useState(false);
  const copyAddress = async () => {
    try { await navigator.clipboard.writeText(LOCKET_JETTON); setCopied(true); toast.success("Jetton address copied"); }
    catch { toast.error("Clipboard unavailable"); }
  };
  return <div className="relative z-10 mx-auto min-h-dvh max-w-3xl px-5 pb-12">
    <header className="flex min-h-20 items-center justify-between gap-4 border-b border-border"><div className="flex min-w-0 items-center gap-3"><Blocks className="size-6 text-gold" /><div><p className="font-display text-2xl font-semibold">Heart Studio</p><p className="text-xs text-muted-foreground">Mini App integration workspace</p></div></div><HeartReactorTrigger /></header>
    <nav className="mt-5 flex gap-2" aria-label="Studio views"><Button variant={view === "workspace" ? "secondary" : "ghost"} onClick={() => setView("workspace")}><Blocks />Workspace</Button><Button variant={view === "integrate" ? "secondary" : "ghost"} onClick={() => setView("integrate")}><Code2 />Integration</Button></nav>
    <main className="py-8">{view === "integrate" ? <IntegrationKit /> : <>
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold">A core, not a redesign</p><h1 className="font-display text-5xl font-semibold leading-tight">Your Mini App.<br /><span className="text-heart">With HEART.</span></h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">Keep your world intact. Bring a wallet holding gate and the Locket reactor into your own experience.</p>
      <div className="mt-7 flex flex-wrap gap-3"><Button onClick={() => setView("integrate")}><Code2 />Integrate HEART<ArrowUpRight /></Button><Button asChild variant="outline"><a href={`https://tonviewer.com/${LOCKET_JETTON}`} target="_blank" rel="noopener noreferrer"><ExternalLink />Jetton explorer</a></Button></div>
      <section className="mt-10 border-y border-border py-6"><h2 className="font-display text-2xl font-semibold">Canonical $LOCKET jetton</h2><div className="mt-3 flex items-start gap-2"><code className="min-w-0 flex-1 break-all text-xs leading-relaxed text-muted-foreground">{LOCKET_JETTON}</code><Button variant="ghost" size="icon" aria-label="Copy jetton address" onClick={() => void copyAddress()}>{copied ? <Check /> : <Copy />}</Button></div><p className="mt-3 text-xs text-muted-foreground">TON mainnet · independently verify the issuer before transacting.</p></section>
      <section className="grid gap-5 py-6 sm:grid-cols-2"><div><h2 className="text-sm font-semibold">Native by default</h2><p className="mt-2 text-xs leading-relaxed text-muted-foreground">An inline heart in your existing header or menu. Your navigation keeps its space.</p></div><div><h2 className="text-sm font-semibold">Honest by design</h2><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Client onboarding is not authentication. Live rewards need an audited vault; protected access needs server enforcement.</p></div></section>
    </>}</main>
    <footer className="border-t border-border pt-5 text-xs text-muted-foreground">Locket Heart · TON · $LOCKET → pure GRAM</footer>
  </div>;
}