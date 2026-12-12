<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Protocol constants (jetton, vault address, min USD) live only in src/locket/config.ts — one place for integrators to change.
- Gate decision logic stays pure in src/locket/gate.ts and is unit-tested — it decides who may enter.
- TON Connect code loads only via the lazy LocketApp behind ClientOnly in src/routes/index.tsx — the SDK needs window and breaks SSR.
- @ton/core is dynamically imported with a Buffer polyfill in src/locket/protocol.ts — it expects Node's Buffer in the browser.
- An empty LOCKET_VAULT means demo mode, which must stay visibly labelled — no fake on-chain claims.
- The Heart Gate is a UX gate, not access control — anything valuable must be enforced on-chain or server-side, since the client check can be bypassed.
- Never ask for, store or log seed phrases or private keys; every transaction is signed in the user's wallet via TON Connect.
- Show amounts and destination before any sendTransaction, and never hardcode a vault address outside config.ts.
- Swap links only go to swap.coffee with the LOCKET_JETTON constant — no user-supplied token addresses in swap URLs.
- Keep src/test/gate.test.ts green before changing gate rules or minimums (bunx vitest run).
- Keep cosmetic identity resolution pure in src/locket/identity.ts and discovery in identity-api.ts — test ownership matching independently of rendering.
- Match collectible archetypes only against configured canonical addresses, positive balances and verified direct NFT ownership — metadata names and Telegram profile fields can be spoofed.
- Keep LocketIdentityProvider inside the lazy browser-only TON subtree; HeartLocket and the identity context must remain SSR-safe — the loading screen imports the artwork without the wallet SDK.
- Scope appearance overrides to the active identity and the current visit; do not persist or authenticate unverified Telegram data — decorative personalization must never change gate or transaction permissions.
- Keep theme material tokens in src/styles.css with data-attribute look scopes — previews and the page must use the same themed artwork without hardcoded component colors.
- Keep HeartCore and its drawer inside the browser-only TON subtree; use the SDK-free reactor-context module for host triggers — this preserves SSR boundaries.
- Default HeartCore docking to inline and let the host place HeartReactorTrigger in a real layout slot; floating is opt-in with bottomOffset — arbitrary host navigation cannot be collision-detected reliably.
- Revoke HeartGate children on account switches, disconnects, wrong network and failed fresh checks — a previous wallet's pass must never be reused.
- Use protocol-reads.ts for positions and totals; never return demo data in production, and disable live mutations until audited get-method and message adapters are connected — setting an address alone is not a safe launch.
- Do not invent ecosystem usage metrics; show unconfigured registry/indexer states until verified sources exist — wallets, users and integrated apps are different measures.
- requireTelegram uses the signed-launch server function and expires visible access after five minutes; it is not a session or replay-safe resource authorization — TON proof and protected-resource enforcement remain required.

- Keep the post-gate demo canvas minimal and integration inside the reactor with a return action — host content must not be replaced by developer onboarding.

- Keep reward-routing validation/export pure in reward-routing.ts and execution disabled until audited adapters exist — a planner must never redirect user entitlements.
- Keep bot secrets inside server handlers and Telegram HMAC verification in the pure Web Crypto verifier — signed launch data is sensitive and must never be logged.
- HeartShell is opt-in inside HeartCore for new hosts; existing hosts retain their own layout and base theme — integration must not impose a redesign.
- Use GiftWallet only inside the lazy TON subtree and label illustrative gift art without rarity claims — connection stays recognizable and SSR-safe.
- Telegram tap haptics are explicit visit-only opt-in and respect quiet/reduced motion — background vibration is disruptive.
