import { Blocks, Users, ExternalLink, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOCKET_JETTON, LOCKET_VAULT } from "@/locket/config";

/** An honest empty state: chain data alone cannot count app integrations or unique users. */
export function EcosystemStats() {
  return <section className="border-t border-border pt-5">
    <h2 className="font-display text-2xl font-semibold">Ecosystem pulse</h2>
    <dl className="mt-4 grid grid-cols-2 gap-5"><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="size-4 text-gold" />Protocol users</dt><dd className="mt-2 text-sm font-medium">Not indexed</dd></div><div><dt className="flex items-center gap-2 text-xs text-muted-foreground"><Blocks className="size-4 text-primary-glow" />Integrated Mini Apps</dt><dd className="mt-2 text-sm font-medium">Not registered</dd></div></dl>
    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Verified usage counts need a protocol indexer and an integration registry. A connected wallet is not a unique person or a verified app.</p>
    <div className="mt-5 flex flex-wrap gap-2"><Button variant="outline" size="sm" asChild><a href={`https://tonviewer.com/${LOCKET_JETTON}`} target="_blank" rel="noopener noreferrer"><ExternalLink />$LOCKET on TON</a></Button>{LOCKET_VAULT && <Button variant="outline" size="sm" asChild><a href={`https://tonviewer.com/${LOCKET_VAULT}`} target="_blank" rel="noopener noreferrer"><Activity />Vault explorer</a></Button>}</div>
  </section>;
}