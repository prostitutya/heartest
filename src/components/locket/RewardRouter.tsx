import { useState } from 'react';
import { ArrowDownToLine, Copy, Wallet, Flame, Users, Split } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { exportRewardPlan, rewardPreset, validateRewardPlan, type RewardPreset } from '@/locket/reward-routing';
const presets = [
  { key: 'developer', label: 'Developer', icon: Wallet }, { key: 'buyback', label: 'Buyback', icon: Flame },
  { key: 'players', label: 'Players', icon: Users }, { key: 'split', label: 'Custom split', icon: Split },
] as const;
export function RewardRouter() {
  const [plan, setPlan] = useState(() => rewardPreset('developer'));
  const [review, setReview] = useState(false);
  const errors = validateRewardPlan(plan);
  const choose = (preset: RewardPreset) => { setReview(false); setPlan((old) => ({ ...rewardPreset(preset), developerWallet: old.developerWallet, tokenAddress: old.tokenAddress, playersPool: old.playersPool })); };
  const output = errors.length === 0 ? exportRewardPlan(plan) : '';
  const download = () => {
    const url = URL.createObjectURL(new Blob([output], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'heart-reward-plan.json'; link.click(); URL.revokeObjectURL(url);
  };
  return <section className="space-y-4 border-t border-border pt-5">
    <div><h3 className="font-display text-xl font-semibold">Put GRAM to work</h3><p className="mt-1 text-xs text-gold">Design-only · no funds move</p></div>
    <div className="grid grid-cols-2 gap-2" aria-label="Reward strategy">{presets.map(({ key, label, icon: Icon }) => <Button key={key} variant={plan.preset === key ? 'secondary' : 'outline'} aria-pressed={plan.preset === key} onClick={() => choose(key)}><Icon />{label}</Button>)}</div>
    <dl className="grid grid-cols-3 gap-3 border-y border-border py-3 text-center text-xs">{[['Developer', plan.developerPercent], ['Buyback', plan.buybackPercent], ['Players', plan.playersPercent]].map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="mt-1 text-lg font-semibold text-gold">{value}%</dd></div>)}</dl>
    {plan.preset === 'split' && <div className="space-y-4">{(['developerPercent', 'buybackPercent', 'playersPercent'] as const).map((key) => <label key={key} className="block space-y-2 text-xs"><span>{key === 'developerPercent' ? 'Developer' : key === 'buybackPercent' ? 'Buyback' : 'Players'} · {plan[key]}%</span><Slider aria-label={key === 'developerPercent' ? 'Developer share' : key === 'buybackPercent' ? 'Buyback share' : 'Players share'} min={0} max={100} step={1} value={[plan[key]]} onValueChange={(values) => { const value = values[0]; if (value !== undefined) setPlan((old) => ({ ...old, [key]: value })); }} /></label>)}</div>}
    {plan.developerPercent > 0 && <label className="block space-y-2 text-xs">Developer wallet<Input aria-label="Developer wallet" placeholder="Mainnet address" value={plan.developerWallet} onChange={(e) => setPlan({ ...plan, developerWallet: e.target.value })} /></label>}
    {plan.buybackPercent > 0 && <label className="block space-y-2 text-xs">Your token contract<Input aria-label="Your token contract" placeholder="Mainnet jetton address" value={plan.tokenAddress} onChange={(e) => setPlan({ ...plan, tokenAddress: e.target.value })} /></label>}
    {plan.playersPercent > 0 && <label className="block space-y-2 text-xs">Player reward pool<Input aria-label="Player reward pool" placeholder="Mainnet pool address" value={plan.playersPool} onChange={(e) => setPlan({ ...plan, playersPool: e.target.value })} /></label>}
    <Button variant="outline" className="w-full" onClick={() => setReview(true)}>Review plan</Button>
    {review && <div role="status" className="space-y-2 text-xs">{errors.length ? errors.map((error) => <p key={error} className="text-destructive">{error}</p>) : <><pre className="max-h-48 overflow-auto rounded-md bg-muted/40 p-3 text-xs"><code>{output}</code></pre><div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => { void navigator.clipboard.writeText(output).then(() => toast.success('Plan copied'), () => toast.error('Clipboard unavailable')); }}><Copy />Copy plan</Button><Button variant="outline" onClick={download}><ArrowDownToLine />Export JSON</Button></div></>}</div>}
    <p className="text-[11px] leading-relaxed text-muted-foreground">Route only developer-owned rewards or a separately consented pool. Users retain their own GRAM claims and unrestricted $LOCKET withdrawals. Buyback/burn needs an audited router, verified token allowlist, fresh quotes, slippage limits and failure recovery.</p>
  </section>;
}
