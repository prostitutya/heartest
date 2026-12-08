import { LOCKET_DECIMALS_FALLBACK, LOCKET_JETTON, TONAPI } from "./config";

export interface LocketHolding {
  /** Human units (already divided by decimals). */
  balance: number;
  raw: bigint;
  decimals: number;
  priceUsd: number;
  usdValue: number;
  jettonWallet: string | null;
}

interface RatesResponse {
  rates?: Record<string, { prices?: Record<string, number> }>;
}

export async function fetchUsdRates(): Promise<{ ton: number; locket: number }> {
  const res = await fetch(`${TONAPI}/rates?tokens=ton,${LOCKET_JETTON}&currencies=usd`);
  if (!res.ok) throw new Error("Price feed unavailable");
  const json = (await res.json()) as RatesResponse;
  const rates = json.rates ?? {};
  const ton = rates["TON"]?.prices?.["USD"] ?? rates["ton"]?.prices?.["USD"] ?? 0;
  const locketEntry = Object.entries(rates).find(([k]) => k.toLowerCase() !== "ton");
  const locket = locketEntry?.[1].prices?.["USD"] ?? 0;
  return { ton, locket };
}

export async function fetchLocketHolding(owner: string): Promise<LocketHolding> {
  const res = await fetch(`${TONAPI}/accounts/${owner}/jettons/${LOCKET_JETTON}?currencies=usd`);
  if (res.status === 404) {
    const { locket } = await fetchUsdRates().catch(() => ({ locket: 0 }));
    return { balance: 0, raw: 0n, decimals: LOCKET_DECIMALS_FALLBACK, priceUsd: locket, usdValue: 0, jettonWallet: null };
  }
  if (!res.ok) throw new Error("Could not read your $LOCKET balance");
  const j = (await res.json()) as {
    balance: string;
    price?: { prices?: Record<string, number> };
    wallet_address?: { address?: string };
    jetton?: { decimals?: number };
  };
  const decimals = j.jetton?.decimals ?? LOCKET_DECIMALS_FALLBACK;
  const raw = BigInt(j.balance || "0");
  const balance = Number(raw) / 10 ** decimals;
  let priceUsd = j.price?.prices?.["USD"] ?? 0;
  if (!priceUsd) priceUsd = (await fetchUsdRates().catch(() => ({ locket: 0 }))).locket;
  return { balance, raw, decimals, priceUsd, usdValue: balance * priceUsd, jettonWallet: j.wallet_address?.address ?? null };
}
