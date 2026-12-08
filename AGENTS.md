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
