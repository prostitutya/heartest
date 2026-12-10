import { useState } from "react";
import { Check, Copy, Code2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { HEART_AGENT_PROMPT, heartIntegrationCode } from "@/locket/integration";
import type { HeartDock } from "@/locket/reactor-context";

export function IntegrationKit({ dock = "inline" }: { dock?: HeartDock }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(key);
      toast.success("Copied to clipboard");
    } catch { toast.error("Clipboard unavailable. Select and copy the text below."); }
  };
  return <section className="space-y-5">
    <div className="flex items-center gap-2 text-gold"><Code2 className="size-4" /><h2 className="font-display text-2xl font-semibold">Build with HEART</h2></div>
    <div className="border-y border-border py-4">
      <div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-sm font-medium">Your app. Its own identity.</h3><Button variant="ghost" size="icon" aria-label="Copy integration code" onClick={() => void copy("code", heartIntegrationCode(dock))}>{copied === "code" ? <Check /> : <Copy />}</Button></div>
      <pre className="overflow-x-auto rounded-md bg-muted/40 p-3 text-xs leading-relaxed text-foreground"><code>{heartIntegrationCode(dock)}</code></pre>
    </div>
    <div className="space-y-3"><h3 className="text-sm font-medium">For Lovable, Cursor & your coding agent</h3><p className="max-h-48 overflow-y-auto text-xs leading-relaxed text-muted-foreground">{HEART_AGENT_PROMPT}</p><Button variant="outline" className="w-full" onClick={() => void copy("prompt", HEART_AGENT_PROMPT)}>{copied === "prompt" ? <Check /> : <Copy />}Copy integration prompt</Button></div>
    <div className="flex gap-3 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground"><ShieldAlert className="mt-0.5 size-4 shrink-0 text-gold" /><p>Onboarding is not access control. Telegram identity, wallet ownership and protected content require independent server verification. GRAM rewards depend on the deployed vault; they are not guaranteed income.</p></div>
  </section>;
}