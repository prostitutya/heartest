import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTonAddress } from "@tonconnect/ui-react";
import { isDemoVault } from "@/locket/config";
import { demoVault, type ProtocolPosition, type ProtocolStatsData } from "@/locket/protocol";
import { fetchLocketHolding } from "@/locket/tonapi";
import { readProtocolPosition, readProtocolStats } from "@/locket/protocol-reads";

/** Everything the protocol screens need: position, stats and the three actions. */
export function useLocketProtocol() {
  const owner = useTonAddress();
  const qc = useQueryClient();
  const demo = isDemoVault();

  const position = useQuery<ProtocolPosition>({
    queryKey: ["locket-position", owner],
    // On-chain reads plug in here once the vault exposes get-methods.
    queryFn: () => readProtocolPosition(owner, demo),
    enabled: !!owner,
    refetchInterval: 5_000,
  });
  const stats = useQuery<ProtocolStatsData>({
    queryKey: ["locket-stats", owner],
    queryFn: () => readProtocolStats(owner, demo),
    refetchInterval: 15_000,
  });
  const refreshAll = () => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("locket") });

  const lock = useMutation({
    mutationFn: async (amount: number) => {
      if (!owner) throw new Error("Connect a wallet first");
      if (!demo) throw new Error("Live vault integration is not ready. No transaction was sent.");
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter an amount to lock");
      const h = await fetchLocketHolding(owner);
      const alreadyLocked = demoVault.position(owner).locked;
      if (amount > h.balance - alreadyLocked + 1e-9) throw new Error("Not enough free $LOCKET");
      demoVault.lock(owner, amount);
    },
    onSuccess: refreshAll,
  });
  const withdraw = useMutation({
    mutationFn: async (amount: number) => {
      if (!owner) throw new Error("Connect a wallet first");
      if (!demo) throw new Error("Live vault integration is not ready. No transaction was sent.");
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("Enter an amount to withdraw");
      demoVault.withdraw(owner, amount);
    },
    onSuccess: refreshAll,
  });
  const claim = useMutation({
    mutationFn: async () => {
      if (!owner) throw new Error("Connect a wallet first");
      if (!demo) throw new Error("Live vault integration is not ready. No transaction was sent.");
      return demoVault.claim(owner);
    },
    onSuccess: refreshAll,
  });

  return { owner, demo, position, stats, lock, withdraw, claim };
}
