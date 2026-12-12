import { createContext, useContext } from "react";
import type { Look, TelegramProfile, WalletIdentity, resolveIdentity } from "./identity";

export interface IdentityContextValue {
  profile: TelegramProfile | null;
  address: string;
  identity: ReturnType<typeof resolveIdentity>;
  wallet: WalletIdentity | undefined;
  look: Look;
  selection: Look | "auto";
  select: (look: Look | "auto") => void;
  loading: boolean;
  error: boolean;
  refresh: () => void;
  haptics: boolean;
  setHaptics: (enabled: boolean) => void;
  quiet: boolean;
  setQuiet: (quiet: boolean) => void;
}
export const IdentityContext = createContext<IdentityContextValue | null>(null);
export const useOptionalIdentity = () => useContext(IdentityContext);
export function useIdentity() {
  const identity = useContext(IdentityContext);
  if (!identity) throw new Error("Identity controls require LocketIdentityProvider.");
  return identity;
}