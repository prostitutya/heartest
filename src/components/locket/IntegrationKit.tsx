import { useState } from 'react';
import { Check, Copy, Code2, ShieldAlert, ArrowUpRight, Paintbrush, PanelsTopLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { builderPrompt, heartIntegrationCode, type HeartHostStyle } from '@/locket/integration';
import type { HeartDock } from '@/locket/reactor-context';
import { HeartLocket } from './HeartLocket';
import { RewardRouter } from './RewardRouter';

export function IntegrationKit({ dock = 'inline' }: { dock?: HeartDock }) {
  const [copied, setCopied] = useState<string | null>(null);
  const [style, setStyle] = useState<HeartHostStyle>('preserve');
  const copy = async (key: string, content: string) => {
    try { await navigator.clipboard.writeText(content); setCopied(key); toast.success('Copied to clipboard'); }
    catch { toast.error('Clipboard unavailable. Select and copy the text below.'); }
  };
  return <section className="space-y-5">
    <div className="flex items-center gap-3"><HeartLocket size={58} animated={false} /><div><p className="text-[10px] uppercase text-gold">The builder launchpad</p><h2 className="font-display text-2xl font-semibold">Build with HEART</h2></div></div>
    <div className="grid grid-cols-2 gap-2" aria-label="Host design"><Button variant={style === 'preserve' ? 'secondary' : 'outline'} aria-pressed={style === 'preserve'} onClick={() => { setStyle('preserve'); setCopied(null); }}><PanelsTopLeft />Keep my design</Button><Button variant={style === 'shell' ? 'secondary' : 'outline'} aria-pressed={style === 'shell'} onClick={() => { setStyle('shell'); setCopied(null); }}><Paintbrush />Heart Shell</Button></div>
    {style === 'shell' && <div className="heart-shell border-y border-border py-4"><div className="mb-5 flex items-center justify-between border-b border-border pb-3"><span className="text-sm font-semibold">My Mini App</span><HeartLocket size={30} animated={false} /></div><p className="text-center font-display text-xl text-primary-glow">Made of HEART.</p></div>}
    <div className="border-y border-border py-4"><div className="mb-3 flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-sm font-medium"><Code2 className="size-4" />{style === 'preserve' ? 'Your app. Its own identity.' : 'A new app. The Heart identity.'}</h3><Button variant="ghost" size="icon" aria-label="Copy integration code" onClick={() => void copy('code', heartIntegrationCode(dock, style))}>{copied === 'code' ? <Check /> : <Copy />}</Button></div><pre className="overflow-x-auto rounded-md bg-muted/40 p-3 text-xs leading-relaxed"><code>{heartIntegrationCode(dock, style)}</code></pre></div>
    <div className="space-y-3"><h3 className="text-sm font-medium">Choose your builder</h3><div className="grid gap-2 sm:grid-cols-3">{[{ name: 'Lovable', url: 'https://lovable.dev' }, { name: 'Cursor', url: 'https://cursor.com' }, { name: 'Windsurf', url: 'https://windsurf.com' }].map((builder) => <Button asChild variant="outline" key={builder.name}><a href={builder.url} target="_blank" rel="noopener noreferrer">{builder.name}<ArrowUpRight /></a></Button>)}</div><Button className="w-full" onClick={() => void copy('prompt', builderPrompt(style))}>{copied === 'prompt' ? <Check /> : <Copy />}Copy complete build prompt</Button><details className="text-xs text-muted-foreground"><summary className="cursor-pointer py-2">View complete prompt</summary><p className="max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed">{builderPrompt(style)}</p></details></div>
    <RewardRouter />
    <div className="flex gap-3 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground"><ShieldAlert className="mt-0.5 size-4 shrink-0 text-gold" /><p>Onboarding is not access control. A signed Telegram launch alone does not secure a Mini App. GRAM rewards depend on a deployed, funded vault and are not guaranteed income. Builder links open their websites; deployment still requires importing this starter and configuring your own app.</p></div>
  </section>;
}
