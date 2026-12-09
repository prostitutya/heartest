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

## Personal identities & the Locket atelier

The intro and dashboard share an appearance selector. Four hand-drawn locket crests change the gemstone, frame, colors and particles: Heart Locket, Redo Rebel (paw crest), Utya Club (duck crest), and Prismatic (faceted diamond). Quiet aura stops the locket and background particles; system reduced-motion preferences are respected.

For optional personalization, place `<LocketIdentityProvider>` **inside** TON Connect and around the gate. Copy `src/components/ui/button.tsx` and `dialog.tsx` plus their dependencies when integrating the appearance selector. The ordinary Heart Gate still works without this provider.

```tsx
<LocketIdentityProvider>
  <Particles />
  <HeartGate minUsd={5}><YourApp /></HeartGate>
</LocketIdentityProvider>
```

- `useIdentity()` exposes the profile, selected look, deterministic seed, detected evidence, discovery state, refresh and quiet-aura controls. Use it only under the provider.
- `resolveIdentity()` is pure and tested. It derives a stable signature from the canonical mainnet wallet address, then Telegram ID, then a neutral guest seed. Three material palettes give the heart its rose, jade or ice signature. This hash is decorative, not cryptographic or globally unique.
- `HeartLocket` also accepts `look`, `soul`, `seed`, `animated` and `quiet`. Preview tiles have no animation. SVG paint IDs are unique per instance.
- Telegram `initDataUnsafe.user` supplies **unverified display data only**. It is not a login, proof of Premium status, wallet linkage, or proof that a username is owned on-chain. Private in-Telegram gifts cannot be read by this starter. No Telegram IDs or usernames are sent to TonAPI.
- Discovery reads public mainnet wallet jettons and up to 200 directly owned NFTs through TonAPI. It is cancellable, cached for one minute, has partial-failure states and a manual retry. A changed/disconnected wallet does not inherit the previous wallet's evidence.
- Matching uses canonical contract/collection addresses, positive raw token balances, NFT ownership and TonAPI's verification flag. Token symbols, artwork and NFT names never unlock an archetype. These third-party observations are cosmetic; even a verified NFT is not a security credential.
- REDO's configured contract comes from [Tonkeeper's token registry](https://github.com/tonkeeper/ton-assets/blob/main/jettons/REDO.yaml). `$UTYAS`, Redo plush, Utya and Telegram collectible collection allowlists in `config.ts` are intentionally empty until exact addresses are independently confirmed. Their looks remain available as **Style preview**, never as false ownership claims. Other verified owned NFTs suggest Prismatic.
- Auto chooses the first detected look in Heart → Rebel → Utya → Prismatic order; without supported holdings it uses a personal heart. Manual selection stays available to everyone, is labelled Preview unless detected, and lasts only for the visit. No profile database or browser-storage tracking is added. Theme changes cannot grant entry or alter the $5 gate.

### Adding a collectible collection safely

Verify its exact mainnet address against the issuer and an independent explorer, normalize it to `workchain:64-hex`, then add it to the appropriate allowlist in `src/locket/config.ts`. Add a fixture for a real matching address and a nonmatching counterfeit in `src/test/identity.test.ts`. Never infer identity from a user-supplied token address or metadata. Keep API failures visibly distinct from an empty wallet; do not turn discovery into authorization.

If a future feature needs authenticated Telegram identity or persisted preferences, validate Telegram's signed init data on the server and separately verify wallet ownership with TON proof before associating the accounts. This cosmetic starter deliberately does neither and never claims to.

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
