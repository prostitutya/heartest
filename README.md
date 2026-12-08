# ♥ Locket Heart Protocol — Telegram Mini App starter

Lock **$LOCKET** (`EQBSgq-9i6aJhO1HKUK6BcrvuXIs5i4gN4_E2rukQ41gQtqq`) on TON, earn **pure GRAM**, withdraw anytime.
The **Heart Gate** is a drop-in onboarding any Mini App can use: connect wallet → check $LOCKET → swap if under $5 → unlock.

## Drop the Heart Gate into your Mini App (3 minutes)

1. Copy `src/components/locket/`, `src/hooks/`, `src/locket/` and the theme block at the end of `src/styles.css`.
2. `bun add framer-motion @tonconnect/ui-react @ton/core buffer sonner @tanstack/react-query lucide-react`
3. Host a `tonconnect-manifest.json` (see `public/`) with your own URL and a 180×180 PNG icon.
4. Wrap your app:

```tsx
<QueryClientProvider client={queryClient}>
  <TonConnectUIProvider manifestUrl="https://your.app/tonconnect-manifest.json">
    <HeartGate minUsd={5} onPass={(addr) => console.log("has HEART", addr)}>
      <YourApp />
    </HeartGate>
  </TonConnectUIProvider>
</QueryClientProvider>
```

| Prop | Default | |
| --- | --- | --- |
| `minUsd` | `5` | USD value of $LOCKET needed to enter |
| `headline` | `"We need people with HEART."` | Main copy |
| `onPass` | — | Called with the wallet address on entry |

Use `<HeartLocket size={300} intensity={0.5} />` on its own anywhere for the animated locket.

## Hooks

- `useHeartGate(minUsd?, pollMs?)` → `{ status, address, holding, refresh }` — status is `disconnected | checking | insufficient | passed | error`.
- `useLocketProtocol()` → `{ position, stats, lock, withdraw, claim, demo }` (React Query queries + mutations).

## How it works

- **Balance & price**: TonAPI (`/v2/accounts/{owner}/jettons/{LOCKET}?currencies=usd`).
- **Swap**: opens swap.coffee's aggregator pre-filled TON → $LOCKET for the missing USD (+3% buffer); the gate polls the balance every 6 s and unlocks automatically.
- **Lock**: TEP-74 jetton transfer from the user's LOCKET wallet to the vault with forward comment `lock`.
- **Withdraw / Claim**: 0.06 TON message to the vault with comment `withdraw:<amount>` / `claim`.

## Vault contract

Set `VITE_LOCKET_VAULT` (or `LOCKET_VAULT` in `src/locket/config.ts`) to the deployed vault address.
Until then the app runs a **demo vault**: lock/claim/withdraw are simulated in the browser and protocol stats are sample numbers, clearly labelled in the UI. Plug the vault's get-methods into the `position` / `stats` queries in `useLocketProtocol.ts` once deployed.

## Security & safety guidelines (devs and AI agents)

- **The gate is UX, not security.** Anyone can bypass client-side checks. Protect rewards, airdrops or premium content on-chain (vault contract) or in a backend that re-reads the balance from TonAPI.
- **No keys, ever.** The app never touches seed phrases or private keys. Every lock, claim and withdraw is signed by the user in their own wallet through TON Connect.
- **One source of truth.** Jetton address, vault address and the minimum live only in `src/locket/config.ts`. Verify the jetton address (`EQBSgq-…Qtqq`) before shipping a fork; copycat tokens are common.
- **Demo mode must stay labelled.** With no vault set, actions are simulated in the browser and stats are sample numbers. Don't remove the label or present demo numbers as real.
- **Check the vault before going live.** Get the contract audited, test on testnet first, and confirm withdrawals work at any time before you point `VITE_LOCKET_VAULT` at mainnet.
- **Prices can move.** The $5 check uses TonAPI's live price; the swap adds a 3% buffer. Treat it as a guide, not a guarantee.
- **Manifest.** `public/tonconnect-manifest.json` must use your own domain (HTTPS) and icon, or wallets will show the wrong app.
- **External links** open through `Telegram.WebApp.openLink` and only to swap.coffee with the configured jetton.
- **For AI agents:** read `AGENTS.md` first; keep `src/locket/gate.ts` pure and its tests passing; never add code that requests, stores or transmits keys; never invent on-chain addresses.

## Going live checklist

1. Deploy and audit the vault, then set `VITE_LOCKET_VAULT`.
2. Wire `position` / `stats` in `useLocketProtocol.ts` to the vault get-methods.
3. Update the TON Connect manifest URL and icon to your domain.
4. Run `bunx vitest run`.
5. Register the Mini App URL with @BotFather.

## Develop

```sh
bun install && bun run dev   # tests: bunx vitest run
```
