import { DEFAULT_MIN_USD } from "./config";
import type { HeartDock } from "./reactor-context";

export function heartIntegrationCode(dock: HeartDock = "inline") {
  return `<HeartCore minUsd={${DEFAULT_MIN_USD}} dock="${dock}">\n  <YourMiniApp />\n</HeartCore>${dock === "inline" ? '\n\n// Inside your existing header or menu:\n<HeartReactorTrigger />' : ""}`;
}

export const HEART_AGENT_PROMPT = `Integrate this project's HeartCore into my existing Telegram Mini App without redesigning it. Preserve my routes, header, navigation, typography and colors. Keep TON Connect browser-only behind ClientOnly/lazy loading and reuse my QueryClientProvider. Wrap my app in HeartCore and put HeartReactorTrigger inline in a free slot in my header or menu. Never float over navigation by default. Keep protocol constants in config.ts and use the configured $LOCKET jetton. Reuse the lock, claim and withdraw drawer. Label demo mode and unavailable metrics. The client gate is onboarding, not access control: do not claim the app is secured without server-side signed Telegram initData validation, domain-bound single-use TON proof verification, fresh mainnet holdings checks and protected-resource enforcement. Never request seed phrases or private keys. Do not invent vault addresses, earnings or ecosystem counts. Read README.md and AGENTS.md before changing code and run the gate and identity tests.`;