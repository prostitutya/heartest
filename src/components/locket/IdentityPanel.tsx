import { Check, Fingerprint, Gem, LoaderCircle, Palette, RefreshCw, Sparkles, Waves } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LOOKS, LOOK_DETAILS } from "@/locket/identity";
import { useIdentity } from "@/locket/identity-context";
import { cn } from "@/lib/utils";
import { HeartLocket } from "./HeartLocket";

export function IdentityPanel() {
  const { profile, address, identity, look, selection, select, loading, error, wallet, refresh, quiet, setQuiet, haptics, setHaptics } = useIdentity();
  const owned = identity.detected.includes(look);
  const status = selection === "auto" ? (owned ? "Detected" : "Personal") : owned ? "Detected" : "Preview";
  const displayName = profile?.username ? `@${profile.username}` : profile?.first_name || (address ? `${address.slice(0, 5)}…${address.slice(-4)}` : "Your HEART");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" className="identity-trigger h-auto w-full justify-between gap-3 px-1 py-3 text-left" aria-label="Customize your aura">
          <span className="flex min-w-0 items-center gap-3">
            <span className="identity-avatar flex size-9 shrink-0 items-center justify-center"><Fingerprint className="size-5 text-gold" /></span>
            <span className="min-w-0"><span className="block truncate text-xs text-muted-foreground">{displayName}</span><span className="block truncate text-sm font-semibold">{LOOK_DETAILS[look].title}</span></span>
          </span>
          <span className="flex shrink-0 items-center gap-2 text-xs text-primary-glow">{loading ? <LoaderCircle className="size-3 animate-spin" /> : <span>{status}</span>}<Palette className="size-4" /></span>
        </Button>
      </DialogTrigger>
      <DialogContent className="appearance-dialog max-h-[90dvh] w-[calc(100%-24px)] max-w-md gap-5 overflow-y-auto rounded-lg p-5 text-left">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-gold">Locket atelier</p>
          <DialogTitle className="font-display text-3xl tracking-normal">Your heart. Your signature.</DialogTitle>
          <DialogDescription className="sr-only">Choose your personal locket appearance and view discovered wallet collectibles.</DialogDescription>
        </div>
        <div className="flex items-center justify-between gap-3 border-y border-border py-3">
          <div className="min-w-0"><p className="truncate text-sm font-semibold">{displayName}</p><p className="text-xs text-muted-foreground">Soul #{identity.seed.toString(16).toUpperCase().padStart(8, "0")}</p></div>
          <Button variant={selection === "auto" ? "secondary" : "ghost"} size="sm" aria-pressed={selection === "auto"} onClick={() => select("auto")}><Sparkles />Auto</Button>
        </div>
        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Locket appearances">
          {LOOKS.map((option) => (
            <Button key={option} variant="ghost" onClick={() => select(option)} aria-pressed={look === option}
              className={cn("look-tile relative flex h-auto min-h-40 flex-col gap-1 overflow-hidden whitespace-normal rounded-lg border px-2 py-3", look === option ? "border-primary-glow bg-primary/10" : "border-border")}
              data-locket-look={option} data-locket-soul={identity.soul}>
              {look === option && <Check className="absolute right-2 top-2 text-primary-glow" />}
              <HeartLocket size={86} look={option} soul={identity.soul} seed={identity.seed} animated={false} />
              <span className="text-sm font-semibold">{LOOK_DETAILS[option].name}</span>
              <span className="text-[10px] text-muted-foreground">{identity.detected.includes(option) ? "Detected in wallet" : "Style preview"}</span>
            </Button>
          ))}
        </div>
        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-semibold"><Gem className="size-4 text-gold" />Wallet signature</h2>
            {address && <Button variant="ghost" size="icon" onClick={refresh} disabled={loading} aria-label="Refresh wallet signature" title="Refresh wallet signature"><RefreshCw className={cn("size-4", loading && "animate-spin")} /></Button>}
          </div>
          <div role="status" className="space-y-2 text-xs text-muted-foreground">
            {!address ? <p>Wallet not connected</p> : loading ? <p>Discovering tokens & collectibles…</p> : error ? <p>Discovery unavailable. Mainnet wallets only. Your look is still available.</p> : identity.evidence.length === 0 ? <p>No supported holdings detected</p> : <div className="flex flex-wrap gap-2">{Array.from(new Set(identity.evidence.map((e) => e.label))).map((label) => <span key={label} className="flex items-center gap-1 border-l-2 border-gold pl-2 text-foreground"><Check className="size-3 text-gold" />{label}</span>)}</div>}
            {wallet?.warnings.map((warning) => <p key={warning}>{warning}</p>)}
            {wallet?.truncated && <p>First 200 collectibles scanned. More may be present.</p>}
          </div>
        </section>
        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="flex items-center gap-2 text-xs text-muted-foreground"><Waves className="size-4" />Quiet aura</span>
          <Switch aria-label="Quiet aura" checked={quiet} onCheckedChange={setQuiet} />
        </div>
        <div className="flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">Telegram tap vibrations</span><Switch aria-label="Telegram tap vibrations" checked={haptics} onCheckedChange={setHaptics} disabled={quiet} /></div>
        <p className="text-[10px] leading-relaxed text-muted-foreground">Looks are cosmetic, not proof of ownership. Public wallet holdings are read through TonAPI. Telegram profile details are unverified; private Telegram gifts are not accessed.</p>
      </DialogContent>
    </Dialog>
  );
}