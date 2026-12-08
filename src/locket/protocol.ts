import type { SendTransactionRequest } from "@tonconnect/ui-react";
import { DEMO_GRAM_PER_LOCKET_DAY, LOCKET_VAULT } from "./config";

export interface ProtocolPosition {
  locked: number;
  pendingGram: number;
  claimedGram: number;
}
export interface ProtocolStatsData {
  totalLocked: number;
  totalGramDistributed: number;
  lockers: number;
  gramPerLocketDay: number;
}

/* ---------------- Demo vault (no contract configured) ---------------- */
interface DemoState { locked: number; claimed: number; accrued: number; since: number }
const key = (owner: string) => `locket-demo:${owner}`;

function readDemo(owner: string): DemoState {
  try {
    const raw = localStorage.getItem(key(owner));
    if (raw) return JSON.parse(raw) as DemoState;
  } catch { /* ignore */ }
  return { locked: 0, claimed: 0, accrued: 0, since: Date.now() };
}
function settle(s: DemoState): DemoState {
  const days = (Date.now() - s.since) / 86_400_000;
  return { ...s, accrued: s.accrued + s.locked * DEMO_GRAM_PER_LOCKET_DAY * days, since: Date.now() };
}
const writeDemo = (owner: string, s: DemoState) => localStorage.setItem(key(owner), JSON.stringify(s));

export const demoVault = {
  position(owner: string): ProtocolPosition {
    const s = settle(readDemo(owner));
    return { locked: s.locked, pendingGram: s.accrued, claimedGram: s.claimed };
  },
  lock(owner: string, amount: number) {
    const s = settle(readDemo(owner));
    writeDemo(owner, { ...s, locked: s.locked + amount });
  },
  withdraw(owner: string, amount: number) {
    const s = settle(readDemo(owner));
    if (amount > s.locked) throw new Error("You can't withdraw more than you locked");
    writeDemo(owner, { ...s, locked: s.locked - amount });
  },
  claim(owner: string): number {
    const s = settle(readDemo(owner));
    writeDemo(owner, { ...s, claimed: s.claimed + s.accrued, accrued: 0 });
    return s.accrued;
  },
  stats(owner: string | null): ProtocolStatsData {
    const mine = owner ? readDemo(owner) : null;
    return {
      totalLocked: 18_420_000 + (mine?.locked ?? 0),
      totalGramDistributed: 412_880 + (mine?.claimed ?? 0),
      lockers: 1_337 + (mine && mine.locked > 0 ? 1 : 0),
      gramPerLocketDay: DEMO_GRAM_PER_LOCKET_DAY,
    };
  },
};

/* ---------------- On-chain message builders ---------------- */
async function core() {
  const { Buffer } = await import("buffer");
  (globalThis as { Buffer?: unknown }).Buffer ??= Buffer;
  return import("@ton/core");
}
const comment = async (text: string) => {
  const { beginCell } = await core();
  return beginCell().storeUint(0, 32).storeStringTail(text).endCell().toBoc().toString("base64");
};
const validUntil = () => Math.floor(Date.now() / 1000) + 600;

/** Jetton transfer (TEP-74) of LOCKET from the user's jetton wallet into the vault. */
export async function buildLockTx(p: { owner: string; jettonWallet: string; rawAmount: bigint }): Promise<SendTransactionRequest> {
  const { beginCell, Address, toNano } = await core();
  const fwd = beginCell().storeUint(0, 32).storeStringTail("lock").endCell();
  const body = beginCell()
    .storeUint(0x0f8a7ea5, 32)
    .storeUint(BigInt(Date.now()), 64)
    .storeCoins(p.rawAmount)
    .storeAddress(Address.parse(LOCKET_VAULT))
    .storeAddress(Address.parse(p.owner))
    .storeBit(0)
    .storeCoins(toNano("0.05"))
    .storeBit(1)
    .storeRef(fwd)
    .endCell();
  return {
    validUntil: validUntil(),
    messages: [{ address: p.jettonWallet, amount: toNano("0.1").toString(), payload: body.toBoc().toString("base64") }],
  };
}

export async function buildVaultCallTx(text: "claim" | `withdraw:${string}`): Promise<SendTransactionRequest> {
  return { validUntil: validUntil(), messages: [{ address: LOCKET_VAULT, amount: "60000000", payload: await comment(text) }] };
}
