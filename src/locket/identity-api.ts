import { z } from "zod";
import { TONAPI } from "./config";
import { canonicalAddress, type TelegramProfile, type WalletIdentity } from "./identity";

const profileSchema = z.object({
  id: z.number().int().positive(), first_name: z.string().max(128),
  username: z.string().max(64).optional(), is_premium: z.boolean().optional(),
});

/** Telegram's unverified profile is presentation data, NEVER authentication. */
export function readTelegramProfile(): TelegramProfile | null {
  const telegram = (window as Window & { Telegram?: { WebApp?: { initDataUnsafe?: { user?: unknown } } } }).Telegram;
  const result = profileSchema.safeParse(telegram?.WebApp?.initDataUnsafe?.user);
  if (!result.success) return null;
  const user = result.data;
  return { id: user.id, first_name: user.first_name,
    ...(user.username ? { username: user.username } : {}),
    ...(user.is_premium !== undefined ? { is_premium: user.is_premium } : {}),
  };
}

const jettonSchema = z.object({ balance: z.string(), jetton: z.object({ address: z.string() }) });
const nftSchema = z.object({
  address: z.string(), owner: z.object({ address: z.string() }).optional(),
  collection: z.object({ address: z.string() }).optional(), verified: z.boolean().optional(),
  metadata: z.object({ name: z.string().max(200).optional() }).optional(),
});

async function publicRead(path: string, signal: AbortSignal) {
  const response = await fetch(`${TONAPI}${path}`, { signal });
  if (!response.ok) throw new Error(response.status === 429 ? "Wallet discovery is busy. Try again shortly." : "Wallet discovery is unavailable.");
  return await response.json() as unknown;
}

/** Public read-only discovery; capped pagination, schema validation, cancellable. */
export async function fetchWalletIdentity(owner: string, signal: AbortSignal): Promise<WalletIdentity> {
  const address = canonicalAddress(owner);
  if (!address) throw new Error("Unsupported wallet address.");
  const wallet: WalletIdentity = { jettons: [], nfts: [], warnings: [], truncated: false };
  const encoded = encodeURIComponent(address);
  await Promise.all([
    (async () => {
      try {
        const result = z.object({ balances: z.array(z.unknown()) }).parse(await publicRead(`/accounts/${encoded}/jettons`, signal));
        wallet.jettons = result.balances.flatMap((item) => {
          const token = jettonSchema.safeParse(item);
          return token.success ? [{ address: token.data.jetton.address, balance: token.data.balance }] : [];
        });
      } catch (error) { if (signal.aborted) throw error; wallet.warnings.push("Token discovery unavailable"); }
    })(),
    (async () => {
      try {
        for (let page = 0; page < 4; page++) {
          const result = z.object({ nft_items: z.array(z.unknown()) }).parse(await publicRead(`/accounts/${encoded}/nfts?limit=50&offset=${page * 50}&indirect_ownership=false`, signal));
          wallet.nfts.push(...result.nft_items.flatMap((item) => {
            const nft = nftSchema.safeParse(item);
            if (!nft.success) return [];
            return [{ address: nft.data.address, owner: nft.data.owner?.address ?? "", collection: nft.data.collection?.address ?? "", verified: nft.data.verified === true, name: nft.data.metadata?.name ?? "Collectible" }];
          }));
          if (result.nft_items.length < 50) break;
          if (page === 3) wallet.truncated = true;
        }
      } catch (error) { if (signal.aborted) throw error; wallet.warnings.push("Collectible discovery unavailable"); }
    })(),
  ]);
  if (wallet.warnings.length === 2) throw new Error("Wallet discovery is unavailable. Your personal look still works.");
  return wallet;
}