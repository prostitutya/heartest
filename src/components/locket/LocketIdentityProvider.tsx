import { useQuery } from "@tanstack/react-query";
import { useTonAddress, useTonWallet } from "@tonconnect/ui-react";
import { MotionConfig } from "framer-motion";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { resolveIdentity, type Look, type TelegramProfile } from "@/locket/identity";
import { fetchWalletIdentity, readTelegramProfile } from "@/locket/identity-api";
import { IdentityContext } from "@/locket/identity-context";

/** Browser-only optional enhancement. Theme overrides last for this visit, not stored. */
export function LocketIdentityProvider({ children }: { children: ReactNode }) {
  const address = useTonAddress();
  const tonWallet = useTonWallet();
  const mainnet = tonWallet?.account.chain === "-239";
  const [profile, setProfile] = useState<TelegramProfile | null>(null);
  const [haptics, setHaptics] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [override, setOverride] = useState<{ key: string; look: Look } | null>(null);
  useEffect(() => { setProfile(readTelegramProfile()); }, []);
  const query = useQuery({
    queryKey: ["locket-identity", address, mainnet],
    queryFn: ({ signal }) => fetchWalletIdentity(address, signal),
    enabled: Boolean(address) && mainnet,
    staleTime: 60_000, retry: 1, refetchOnWindowFocus: false,
  });
  const wallet = mainnet ? query.data : undefined;
  const identity = useMemo(() => resolveIdentity(mainnet ? address : "", profile, wallet), [address, mainnet, profile, wallet]);
  const key = address || (profile ? `telegram:${profile.id}` : "visitor");
  const selection = override?.key === key ? override.look : "auto";
  const look = selection === "auto" ? identity.automatic : selection;
  useEffect(() => {
    const root = document.documentElement;
    root.dataset["locketLook"] = look;
    root.dataset["locketSoul"] = identity.soul;
    root.dataset["locketQuiet"] = String(quiet);
    return () => {
      delete root.dataset["locketLook"];
      delete root.dataset["locketSoul"];
      delete root.dataset["locketQuiet"];
    };
  }, [look, identity.soul, quiet]);
  return (
    <IdentityContext.Provider value={{
      profile, address, identity, wallet, look, selection,
      select: (next) => setOverride(next === "auto" ? null : { key, look: next }),
      loading: Boolean(address) && mainnet && query.isFetching,
      error: Boolean(address) && (!mainnet || query.isError),
      refresh: () => { if (mainnet && address) void query.refetch(); },
      quiet, setQuiet, haptics, setHaptics,
    }}>
      <MotionConfig reducedMotion={quiet ? "always" : "user"}>{children}</MotionConfig>
    </IdentityContext.Provider>
  );
}