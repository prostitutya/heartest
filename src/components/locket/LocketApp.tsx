import { THEME, TonConnectUIProvider } from "@tonconnect/ui-react";
import { HeartCore } from "./HeartCore";
import { Particles } from "./Particles";
import { HeartStudio } from "./HeartStudio";
import { LocketIdentityProvider } from "./LocketIdentityProvider";

/** Browser-only app root (TON Connect needs window). Loaded lazily from the / route. */
export default function LocketApp() {
  return (
    <TonConnectUIProvider manifestUrl={`${window.location.origin}/tonconnect-manifest.json`}
      uiPreferences={{ theme: THEME.DARK }}>
      <LocketIdentityProvider>
        <Particles />
        <HeartCore>
          <HeartStudio />
        </HeartCore>
      </LocketIdentityProvider>
    </TonConnectUIProvider>
  );
}
