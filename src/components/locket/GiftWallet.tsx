import { useState } from 'react';
import { useTonAddress, useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';
import { Copy, LogOut, Wallet, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useOptionalIdentity } from '@/locket/identity-context';
import { GiftArtwork, type GiftKind } from './GiftArtwork';

export function GiftWallet() {
  const address = useTonAddress();
  const wallet = useTonWallet();
  const [connect] = useTonConnectUI();
  const identity = useOptionalIdentity();
  const [busy, setBusy] = useState(false);
  const owned = identity?.identity.evidence.filter((item) => item.kind === 'nft') ?? [];
  const kind: GiftKind = identity?.look === 'feline' ? 'cat' : identity?.look === 'rebel' ? 'plush' : 'heart';
  const disconnect = async () => {
    setBusy(true);
    try { await connect.disconnect(); } catch { toast.error('Could not disconnect. Try again.'); } finally { setBusy(false); }
  };
  const artwork = <span className="gift-wallet-art flex items-center" aria-hidden="true">{address ? <GiftArtwork kind={kind} /> : <><GiftArtwork kind="heart" /><GiftArtwork kind="plush" /><GiftArtwork kind="cat" /><GiftArtwork kind="dogg" /></>}</span>;
  if (!address) return <Button variant="outline" className="gift-wallet h-11 gap-2 px-2.5" onClick={() => void connect.openModal()} aria-label="Connect wallet">{artwork}<span className="text-xs font-semibold">Connect wallet</span></Button>;
  return <Popover><PopoverTrigger asChild><Button variant="outline" className="gift-wallet h-11 gap-2 px-2.5" aria-label="Wallet account">{artwork}<span className="text-xs">{address.slice(0, 4)}…{address.slice(-4)}</span></Button></PopoverTrigger>
    <PopoverContent align="end" className="w-72 space-y-4 border-border bg-popover p-4">
      <div className="flex items-center gap-2"><Wallet className="size-4 text-gold" /><h2 className="text-sm font-semibold">Your wallet</h2></div>
      <p className="break-all text-xs text-muted-foreground">{address}</p>
      <p className="text-xs text-gold">{wallet?.account.chain === '-239' ? 'TON mainnet' : 'Wrong network · use mainnet'}</p>
      <p className="text-xs text-muted-foreground">{identity?.loading ? 'Discovering collectibles…' : `${owned.length} verified directly owned NFT${owned.length === 1 ? '' : 's'} discovered`}</p>
      <p className="text-[10px] text-muted-foreground">Gift-inspired artwork · no price or rarity ranking. Private Telegram gifts are not accessed.</p>
      <Button variant="outline" className="w-full" onClick={() => { void navigator.clipboard.writeText(address).then(() => toast.success('Address copied'), () => toast.error('Clipboard unavailable')); }}><Copy />Copy address</Button>
      <Button variant="ghost" className="w-full text-destructive" disabled={busy} onClick={() => void disconnect()}>{busy ? <LoaderCircle className="animate-spin" /> : <LogOut />}Disconnect</Button>
    </PopoverContent>
  </Popover>;
}
