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

## Develop

```sh
bun install && bun run dev   # tests: bunx vitest run
```
