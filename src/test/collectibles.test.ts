import { describe, expect, it } from 'vitest';
import { IDENTITY_ASSETS } from '@/locket/config';
import { resolveIdentity, type WalletIdentity } from '@/locket/identity';
const owner = `0:${'1'.repeat(64)}`;
const collection = `0:${'2'.repeat(64)}`;
const nft = { address: `0:${'3'.repeat(64)}`, owner, collection, verified: true, name: 'Scared Cat' };
const wallet: WalletIdentity = { jettons: [], nfts: [nft], warnings: [], truncated: false };
describe('Configured gift matching', () => {
  it('matches Scared Cats only by configured collection and direct ownership', () => { const assets = { ...IDENTITY_ASSETS, scaredCatCollections: [collection] }; expect(resolveIdentity(owner, null, wallet, assets).detected).toEqual(['feline']); expect(resolveIdentity(owner, null, { ...wallet, nfts: [{ ...nft, owner: collection }] }, assets).detected).toEqual([]); });
  it('matches Skitty through its canonical allowlist', () => { expect(resolveIdentity(owner, null, wallet, { ...IDENTITY_ASSETS, skittyCollections: [collection] }).detected).toEqual(['feline']); });
  it('does not infer cat ownership from a metadata name', () => { expect(resolveIdentity(owner, null, wallet).detected).toEqual(['prism']); });
  it('does not trust an unverified matching NFT', () => { expect(resolveIdentity(owner, null, { ...wallet, nfts: [{ ...nft, verified: false }] }, { ...IDENTITY_ASSETS, scaredCatCollections: [collection] }).detected).toEqual([]); });
  it('matches Heart Lockets and Snoop Dogg only when configured', () => { expect(resolveIdentity(owner, null, wallet, { ...IDENTITY_ASSETS, heartLocketCollections: [collection] }).evidence[0]?.label).toBe('Heart Locket collectible'); expect(resolveIdentity(owner, null, wallet, { ...IDENTITY_ASSETS, snoopDoggCollections: [collection] }).evidence[0]?.label).toBe('Snoop Dogg collectible'); });
});
