import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTonAddress, useTonConnectUI } from "@tonconnect/ui-react";
import { isDemoVault } from "@/locket/config";
import { buildLockTx, buildVaultCallTx, demoVault, type ProtocolPosition, type ProtocolStatsData } from "@/locket/protocol";
import { fetchLocketHolding } from "@/locket/tonapi";

/** Everything the protocol screens need: position, stats and the three actions. */
export function useLocketProtocol() {
  const owner = useTonAddress();
  const [tonConnect] = useTonConnectUI();
  const qc = useQueryClient();
  const demo = isDemoVault();

  const position = useQuery<ProtocolPosition>({
    queryKey: ["locket-position", owner],
    // On-chain reads plug in here once the vault exposes get-methods.
    queryFn: async () => (demo ? demoVault.position(owner) : { locked: 0, pendingGram: 0, claimedGram: 0 }),
    enabled: !!owner,
    refetchInterval: 5_000,
  });
  const stats = useQuery<ProtocolStatsData>({
    queryKey: ["locket-stats", owner],
    queryFn: async () => demoVault.stats(owner || null),
    refetchInterval: 15_000,
  });
  const refreshAll = () => qc.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("locket") });

  const lock = useMutation({
    mutationFn: async (amount: number) => {
      if (amount <= 0) throw new Error("Enter an amount to lock");
      const h = await fetchLocketHolding(owner);
      if (!demo) {
        if (!h.jettonWallet) throw new Error("No $LOCKET wallet found");
        const raw = BigInt(Math.floor(amount * 10 ** h.decimals));
        await tonConnect.sendTransaction(await buildLockTx({ owner, jettonWallet: h.jettonWallet, rawAmount: raw }));
        return;
      }
      const alreadyLocked = demoVault.position(owner).locked;
      if (amount > h.balance - alreadyLocked + 1e-9) throw new Error("Not enough free $LOCKET");
      demoVault.lock(owner, amount);
    },
    onSuccess: refreshAll,
  });
  const withdraw = useMutation({
    mutationFn: async (amount: number) => {
      if (amount <= 0) throw new Error("Enter an amount to withdraw");
      if (!demo) return void (await tonConnect.sendTransaction(await buildVaultCallTx(`withdraw:${amount}`)));
      demoVault.withdraw(owner, amount);
    },
    onSuccess: refreshAll,
  });
  const claim = useMutation({
    mutationFn: async () => {
      if (!demo) return void (await tonConnect.sendTransaction(await buildVaultCallTx("claim")));
      return demoVault.claim(owner);
    },
    onSuccess: refreshAll,
  });

  return { owner, demo, position, stats, lock, withdraw, claim };
}
