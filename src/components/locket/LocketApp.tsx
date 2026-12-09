import { THEME, TonConnectUIProvider } from "@tonconnect/ui-react";
import { HeartGate } from "./HeartGate";
import { Particles } from "./Particles";
import { ProtocolDashboard } from "./ProtocolDashboard";
import { LocketIdentityProvider } from "./LocketIdentityProvider";

/** Browser-only app root (TON Connect needs window). Loaded lazily from the / route. */
export default function LocketApp() {
  return (
    <TonConnectUIProvider manifestUrl={`${window.location.origin}/tonconnect-manifest.json`}
      uiPreferences={{ theme: THEME.DARK }}>
      <LocketIdentityProvider>
        <Particles />
        <HeartGate>
          <ProtocolDashboard />
        </HeartGate>
      </LocketIdentityProvider>
    </TonConnectUIProvider>
  );
}
