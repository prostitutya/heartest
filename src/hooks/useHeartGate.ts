import { useQuery } from "@tanstack/react-query";
import { useTonAddress } from "@tonconnect/ui-react";
import { DEFAULT_MIN_USD } from "@/locket/config";
import { evaluateGate, type GateStatus } from "@/locket/gate";
import { fetchLocketHolding, type LocketHolding } from "@/locket/tonapi";

export interface HeartGateState {
  status: GateStatus;
  address: string;
  holding: LocketHolding | undefined;
  minUsd: number;
  refresh: () => Promise<unknown>;
}

/** Wallet + $LOCKET balance + gate decision. Drop-in for any Mini App. */
export function useHeartGate(minUsd: number = DEFAULT_MIN_USD, pollMs?: number): HeartGateState {
  const address = useTonAddress();
  const q = useQuery({
    queryKey: ["locket-holding", address],
    queryFn: () => fetchLocketHolding(address),
    enabled: !!address,
    refetchInterval: pollMs ?? false,
    staleTime: 10_000,
  });
  const status = evaluateGate({
    connected: !!address,
    loading: q.isPending,
    error: q.isError,
    usdValue: q.data?.usdValue,
    minUsd,
  });
  return { status, address, holding: q.data, minUsd, refresh: q.refetch };
}
