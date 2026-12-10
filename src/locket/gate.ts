/** Pure Heart Gate rule, kept separate so it is testable. */
export type GateStatus = "disconnected" | "checking" | "insufficient" | "passed" | "error";

export function evaluateGate(input: {
  connected: boolean;
  loading: boolean;
  error: boolean;
  usdValue: number | undefined;
  minUsd: number;
}): GateStatus {
  if (!input.connected) return "disconnected";
  if (input.loading) return "checking";
  if (input.error || input.usdValue === undefined || !Number.isFinite(input.usdValue) || input.usdValue < 0 || !Number.isFinite(input.minUsd) || input.minUsd <= 0) return "error";
  return input.usdValue >= input.minUsd ? "passed" : "insufficient";
}

/** TON needed to buy `usd` worth, with a 3% buffer for slippage and fees. */
export function tonForUsd(usd: number, tonPrice: number): number {
  if (tonPrice <= 0) return 0;
  return Math.ceil((usd / tonPrice) * 1.03 * 100) / 100;
}
