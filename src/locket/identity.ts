import { IDENTITY_ASSETS, LOCKET_JETTON } from "./config";

export const LOOKS = ["heart", "rebel", "utya", "feline", "prism"] as const;
export type Look = (typeof LOOKS)[number];
export type Soul = "rose" | "jade" | "ice";
export const LOOK_DETAILS: Record<Look, { name: string; title: string; symbol: string }> = {
  heart: { name: "Heart Locket", title: "Celestial Heart", symbol: "♥" },
  rebel: { name: "Redo Rebel", title: "Rebel Guardian", symbol: "✦" },
  utya: { name: "Utya Club", title: "Golden Duck", symbol: "◈" },
  feline: { name: "Feline Club", title: "Velvet Guardian", symbol: "♧" },
  prism: { name: "Prismatic", title: "Prismatic Soul", symbol: "◇" },
};

export interface TelegramProfile {
  id: number;
  first_name: string;
  username?: string;
  is_premium?: boolean;
}
export interface IdentityJetton { address: string; balance: string }
export interface IdentityNft {
  address: string;
  owner: string;
  collection: string;
  verified: boolean;
  name: string;
}
export interface WalletIdentity {
  jettons: IdentityJetton[];
  nfts: IdentityNft[];
  warnings: string[];
  truncated: boolean;
}
export interface IdentityEvidence { look: Look; label: string; kind: "jetton" | "nft"; address: string }

/** Normalize bounceable/non-bounceable addresses and verify their CRC16.
 * Pure/browser-safe: do not pull the TON SDK into the SSR import graph.
 */
export function canonicalAddress(value: string): string | null {
  if (/^-?\d+:[a-f\d]{64}$/i.test(value)) return value.toLowerCase();
  if (!/^[\w+/\-]{48}$/.test(value)) return null;
  try {
    const decoded = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Array.from(decoded, (c) => c.charCodeAt(0));
    if (bytes.length !== 36) return null;
    const tag = bytes[0];
    if (tag !== 0x11 && tag !== 0x51) return null; // Mainnet only; reject test-only flag.
    let crc = 0;
    for (const byte of bytes.slice(0, 34)) {
      crc ^= byte << 8;
      for (let i = 0; i < 8; i++) crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
    }
    if (bytes[34] !== (crc >> 8) || bytes[35] !== (crc & 0xff)) return null;
    const workchain = bytes[1];
    if (workchain === undefined) return null;
    return `${workchain > 127 ? workchain - 256 : workchain}:${bytes.slice(2, 34).map((b) => b.toString(16).padStart(2, "0")).join("")}`;
  } catch { return null; }
}

export function soulSeed(value: string): number {
  let seed = 2166136261;
  for (const char of value) { seed ^= char.charCodeAt(0); seed = Math.imul(seed, 16777619); }
  return seed >>> 0;
}

export function resolveIdentity(
  owner: string,
  profile: TelegramProfile | null,
  wallet?: WalletIdentity,
  assets = IDENTITY_ASSETS,
) {
  const canonicalOwner = canonicalAddress(owner);
  const seed = soulSeed(canonicalOwner ?? (profile ? `telegram:${profile.id}` : "locket:visitor"));
  const soul: Soul = (["rose", "jade", "ice"] as const)[seed % 3] ?? "rose";
  const evidence: IdentityEvidence[] = [];
  const matches = (address: string, configured: string) => Boolean(configured && canonicalAddress(address) && canonicalAddress(address) === canonicalAddress(configured));
  if (canonicalOwner && wallet) {
    for (const token of wallet.jettons) {
      if (!/^\d+$/.test(token.balance) || BigInt(token.balance) <= 0n) continue;
      if (matches(token.address, LOCKET_JETTON)) evidence.push({ look: "heart", label: "$LOCKET holder", kind: "jetton", address: token.address });
      if (matches(token.address, assets.redoJetton)) evidence.push({ look: "rebel", label: "$REDO holder", kind: "jetton", address: token.address });
      if (matches(token.address, assets.utyasJetton)) evidence.push({ look: "utya", label: "$UTYAS holder", kind: "jetton", address: token.address });
    }
    for (const nft of wallet.nfts) {
      if (!nft.verified || canonicalAddress(nft.owner) !== canonicalOwner) continue;
      let look: Look = "prism";
      let label = "Verified NFT";
      if (assets.heartLocketCollections.some((c) => matches(nft.collection, c))) { look = "heart"; label = "Heart Locket collectible"; }
      else if (assets.scaredCatCollections.some((c) => matches(nft.collection, c))) { look = "feline"; label = "Scared Cat collectible"; }
      else if (assets.skittyCollections.some((c) => matches(nft.collection, c))) { look = "feline"; label = "Skitty collectible"; }
      else if (assets.snoopDoggCollections.some((c) => matches(nft.collection, c))) { look = "prism"; label = "Snoop Dogg collectible"; }
      else if (assets.redoPlushCollections.some((c) => matches(nft.collection, c))) { look = "rebel"; label = "Redo plush"; }
      else if (assets.utyaCollections.some((c) => matches(nft.collection, c))) { look = "utya"; label = "Utya collectible"; }
      else if (assets.telegramCollections.some((c) => matches(nft.collection, c))) label = "Telegram collectible";
      evidence.push({ look, label, kind: "nft", address: nft.address });
    }
  }
  const detected = LOOKS.filter((look) => evidence.some((e) => e.look === look));
  return { seed, soul, evidence, detected, automatic: detected[0] ?? "heart" as Look };
}