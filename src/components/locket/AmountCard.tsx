import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { HeartButton } from "./HeartButton";
import { Button } from "@/components/ui/button";

interface Props { title: string; icon: ReactNode; hint: string; max: number; cta: string; loading: boolean; disabled?: boolean; onSubmit: (n: number) => Promise<unknown>; success: (n: number) => string; footnote?: ReactNode }

/** Shared amount-input card for lock and withdraw. */
export function AmountCard({ title, icon, hint, max, cta, loading, disabled = false, onSubmit, success, footnote }: Props) {
  const [v, setV] = useState("");
  const n = Number(v);
  const submit = async () => {
    try { await onSubmit(n); toast.success(success(n)); setV(""); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Transaction cancelled"); }
  };
  return (
    <section className="border-b border-border pb-5">
      <div className="flex items-center gap-2 text-sm font-medium">{icon}{title}</div>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-input bg-background/40 px-4 py-3">
        <input inputMode="decimal" placeholder="0" value={v} aria-label={`${title} amount`}
          onChange={(e) => setV(e.target.value.replace(/[^0-9.]/g, ""))}
          className="min-w-0 bg-transparent text-2xl font-semibold outline-hidden placeholder:text-muted-foreground/50" />
        <Button variant="secondary" size="sm" onClick={() => setV(String(Math.floor(max * 1e4) / 1e4))} className="shrink-0 text-xs font-semibold text-gold">MAX</Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Available: {max.toLocaleString(undefined, { maximumFractionDigits: 4 })} $LOCKET</p>
      <HeartButton className="mt-4" loading={loading} disabled={disabled || !Number.isFinite(n) || n <= 0 || n > max + 1e-9} onClick={submit}>{cta}</HeartButton>
      {footnote}
    </section>
  );
}
