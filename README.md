# ♥ Locket Heart Protocol — Telegram Mini App starter

Lock **$LOCKET** (`EQBSgq-9i6aJhO1HKUK6BcrvuXIs5i4gN4_E2rukQ41gQtqq`) on TON, earn **pure GRAM**, withdraw anytime.
The **Heart Core** is drop-in onboarding any Mini App can use: connect wallet → check $LOCKET → swap if under the configured minimum → welcome → fold into a native heart. Tap the heart to open the lock/claim/withdraw reactor without replacing your app.

**Status:** working browser integration starter, not a production security service or deployed rewards protocol. Mainnet holdings are read through TonAPI; the vault is a labelled simulation. Lovable Cloud and a securely stored bot token power optional signed Telegram launch verification. This is not a wallet-linked login: TON proof, replay-safe authorization, a deployment registry and live vault adapters remain unfinished.

## Drop the Heart Gate into your Mini App (3 minutes)

1. Copy `src/components/locket/`, the relevant hooks in `src/hooks/`, `src/locket/`, `src/lib/utils.ts`, and the Locket theme into your application. Also copy the used `src/components/ui/` controls (button, dialog, drawer and switch). Preserve your own fonts, base tokens and app layout rather than replacing your global stylesheet.
2. `bun add framer-motion @tonconnect/ui-react @ton/core buffer sonner @tanstack/react-query lucide-react vaul @radix-ui/react-dialog @radix-ui/react-slot @radix-ui/react-switch class-variance-authority clsx tailwind-merge zod`
3. Host a `tonconnect-manifest.json` (see `public/`) with your own URL and a 180×180 PNG icon.
4. Wrap your app:

```tsx
<QueryClientProvider client={queryClient}>
  <TonConnectUIProvider manifestUrl="https://your.app/tonconnect-manifest.json">
    <LocketIdentityProvider>
      <HeartCore dock="inline">
        <YourApp />
      </HeartCore>
    </LocketIdentityProvider>
  </TonConnectUIProvider>
</QueryClientProvider>
```

| Prop | Default | |
| --- | --- | --- |
| `minUsd` | `5` | USD value of $LOCKET needed to enter |
| `headline` | `"NO HEART. NO ENTRY."` | Main copy |
| `onPass` | — | Called with the wallet address on entry |

The table above describes the standalone `HeartGate`. `HeartCore` uses the same minimum and adds the reactor shell. Keep the numeric default in `src/locket/config.ts`, not scattered across host integrations.

### Native docking, not an overlay takeover

Place `<HeartReactorTrigger />` inside your existing header, menu or settings layout, under `HeartCore`. The default `dock="inline"` creates **no fixed widget**; the host owns placement and available space. Multiple inline triggers can open the same drawer, but use one primary trigger for the fold animation. Do not mount a trigger outside the gate's children.

| HeartCore prop | Default | Purpose |
| --- | --- | --- |
| `dock` | `"inline"` | `inline`, `bottom-right` or `bottom-left` |
| `bottomOffset` | `"1rem"` | Host bottom-bar height plus spacing, a CSS length; floating only |
| `minUsd` | configured default | Positive USD holding threshold |
| `requireTelegram` | `false` | Optional server-verified signed Telegram launch check (not wallet authorization) |
| `telegramUrl` | absent | Your registered `https://t.me/...` Mini App launch link |

Floating is opt-in. Account for your own bottom navigation, keyboard, banners and Telegram safe areas; no widget can guarantee automatic collision avoidance in an arbitrary host app. Prefer inline whenever possible. The drawer uses focus containment, Escape/backdrop dismissal and touch drag dismissal, and does not scale or redesign the host.

The large locket shares its layout animation with the inline trigger. Wallet disconnect, a changed account, a non-mainnet wallet, a balance below the threshold or a failed balance refresh removes the host immediately. The welcome timer is cancelled when the wallet state changes. Holdings refresh every 15 seconds while the gate is mounted, and every 6 seconds during swap; this is **not** continuous server authorization.

### Developer and reactor preview

The starter reveals **Your Mini APP**, a minimal host canvas, after the holding check. Replace it with your existing Mini App, not a new forced navigation shell. The intro's **Preview the reactor** opens only the drawer; it does not pass the holding gate or grant host access. Without a wallet, lock/claim/withdraw cannot run. With no vault configured, all actions are explicitly simulated.

The reactor includes wallet holdings, simulated position and rewards, lock/withdraw controls, protocol totals, source/last-read information, explorer links and honest unconfigured states for ecosystem users and integrated Mini Apps. The **Build with HEART** view offers copyable code and a complete agent prompt, also exported from `src/locket/integration.ts`. Copying a prompt is not one-click deployment.

Use `<HeartLocket size={300} intensity={0.5} />` on its own anywhere for the animated locket.

## Personal identities & the Locket atelier

The intro and dashboard share an appearance selector. Five hand-drawn locket crests change the gemstone, frame, colors and particles: Heart Locket, Redo Rebel (paw crest), Utya Club (duck crest), Feline Club (cat crest), and Prismatic (faceted diamond). Quiet aura stops the locket and background particles; system reduced-motion preferences are respected.

For optional personalization, place `<LocketIdentityProvider>` **inside** TON Connect and around the gate. The ordinary Heart Gate and Heart Core still work without this provider. The shipped identity provider changes root theme tokens; for an existing app, scope its theme writes to your own Heart-only wrapper instead of globally retheming the host.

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
- Auto chooses the first detected look in Heart → Rebel → Utya → Feline → Prismatic order; without supported holdings it uses a personal heart. Manual selection stays available to everyone, is labelled Preview unless detected, and lasts only for the visit. No profile database or browser-storage tracking is added. Theme changes cannot grant entry or alter the $5 gate.

### Adding a collectible collection safely

Verify its exact mainnet address against the issuer and an independent explorer, normalize it to `workchain:64-hex`, then add it to the appropriate allowlist in `src/locket/config.ts`. Add a fixture for a real matching address and a nonmatching counterfeit in `src/test/identity.test.ts`. Never infer identity from a user-supplied token address or metadata. Keep API failures visibly distinct from an empty wallet; do not turn discovery into authorization.

If a future feature needs authenticated Telegram identity or persisted preferences, validate Telegram's signed init data on the server and separately verify wallet ownership with TON proof before associating the accounts. The optional launch check now validates signed Telegram data; it does not link a wallet or create an authorization session.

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
Until then the app runs a **demo vault**: lock/claim/withdraw are simulated in the browser and protocol stats are sample numbers, clearly labelled in the UI. Demo positions are stored locally per wallet for testing, are editable by the user and are not chain state. The on-chain message builders remain available in `protocol.ts`, but **live UI mutations are disabled**. Setting an address does not enable transfers: production reads intentionally return unavailable until audited vault get-methods are connected through `protocol-reads.ts`. Implement and verify the matching write adapters before enabling live actions.

### What “secure your Mini App” actually requires

Do not market this client gate as uncheatable or as authentication. TON Connect supplies an address and signing transport, not a verified server session; browser globals and client code can be spoofed.

Before protecting valuable host resources:

1. Enable a server backend and store the Telegram bot token only in server secrets.
2. Validate Telegram's signed `initData` with expiry and replay protection; never trust `initDataUnsafe`.
3. Issue a short-lived single-use challenge and verify domain-bound TON proof, timestamp, network and wallet public-key/account binding server-side.
4. Read the exact configured mainnet jetton balance and a fresh trusted price server-side; fail closed on errors. Link Telegram and wallet identity only after both proofs succeed.
5. Enforce authorization on every protected API/resource, use short-lived sessions, rate limits and explicit renewal/revocation. Recheck holding eligibility under the host's documented policy.
6. Protect payouts and withdrawals in the audited contract itself. A UI drawer, QR code, badge or balance check cannot protect a smart contract.

`requireTelegram` now requires a valid bot-signed launch payload and fails closed on missing, expired or rejected data. A valid payload can still be replayed within its lifetime; it is not proof of an active Telegram client or wallet-linked resource access. Default browser preview remains available for developers; production authentication must never use a preview bypass.

GRAM rewards are contingent on real vault funding and contract economics, not guaranteed self-financing. Counts of unique protocol users need an indexer; integrated Mini Apps need a registered and verified deployment registry. Do not count browser visits, connected wallets or copied prompts as secured apps.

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

1. Deploy and audit the vault; test lock, claim and unrestricted withdrawal on testnet before setting `VITE_LOCKET_VAULT`.
2. Wire `protocol-reads.ts` to audited vault get-methods, implement matching write adapters and transaction confirmation, and only then enable live mutations. Never show wallet submission as confirmed settlement.
3. Update the TON Connect manifest URL and icon to your domain.
4. Run `bunx vitest run`.
5. Register the Mini App URL with @BotFather.
6. Complete server Telegram and TON proof verification before claiming protected host access. Configure verified usage sources or keep their unavailable labels.
7. Place the heart inline and test your real header, bottom navigation, keyboard and Telegram safe areas on mobile. Test disconnects and account changes while the drawer is open.

## Develop

```sh
bun install && bun run dev   # tests: bunx vitest run
```


## Gift wallet, Heart Shell and builder launchpad

`GiftWallet` replaces the default blue connect control with original gift-inspired Heart Locket, plush, cat and dogg miniatures. It still opens TON Connect's wallet chooser and exposes copy address/disconnect for an active wallet. Artwork is illustrative, not an expensive-gift ranking or an ownership claim. The active appearance can be manually previewed. Discovery counts refer to verified directly owned public NFTs, not private Telegram gifts. No floor-price feed is configured. Canonical allowlists for Heart Lockets, Redo plush, Scared Cats, Skitty and Snoop Dogg remain empty until independently confirmed.

Existing apps should keep `HeartCore` plus an inline trigger. New apps can explicitly adopt the theme:

```tsx
<HeartCore>
  <HeartShell title="My Mini App"><MyContent /></HeartShell>
</HeartCore>
```

`HeartShell` supplies a native header slot for the heart and a themed content area; it belongs **inside** HeartCore. Copy the theme tokens for a new app; preserve existing base tokens and scope identity theme writes when integrating an old app. Do not duplicate the host's header or navigation. The launchpad's design selector exports the corresponding code and agent prompt. Lovable, Cursor and Windsurf links are ordinary builder website links, not a published package, automatic remix or deployment API. Import the source and configure your own manifest and bot before deployment. Platform badges are controlled by the platform plan and settings, not CSS or DOM hiding.

## GRAM reward-routing plans

The launchpad exports reviewed JSON for developer funding, own-token buyback, player pools or custom splits. This is a **design-only planner**, not an executed contract. Shares must be integer percentages from 0 to 100 and total 100; every nonzero destination needs a valid mainnet address. It never changes a user's claim entitlement, lock position or withdrawal permission. Only developer-owned rewards or separately consented pools may fund a route. A syntactically valid address is not a verified recipient or safe token.

Before executing a plan, build and audit a router with recipient/token allowlists, funding/consent checks, chain confirmation, fresh quotes, slippage/deadline caps, gas accounting and failure/refund handling. Burn functionality depends on the target token and must not be assumed. Never execute exported JSON directly as trusted instructions. No guaranteed yield, buyback or self-financing claims.

## Signed Telegram launch verification

`checkTelegramLaunch` is a POST server function using the existing encrypted `TELEGRAM_BOT_TOKEN`. The token is read only inside its server handler. It checks Telegram's HMAC, rejects duplicate query fields, validates the signed user ID and limits payload age to five minutes (30-second forward clock allowance). Responses are `no-store`; payloads, tokens and identities are never logged. `HeartCore requireTelegram` blocks missing/rejected/unconfigured checks and revokes its visible subtree when the signed launch expires. Relaunch in Telegram for fresh data. Developer browser preview is the default when `requireTelegram` is false; do not use it for protected production resources.

This endpoint creates no session, consumes no single-use challenge, authenticates no wallet and persists no identity. Complete persistent replay protection, domain-bound TON proof and resource-level server authorization separately before advertising security. Never trust a browser status flag as authorization. Publish the app to deploy the server function and the configured secret to the published site.

Tap haptics are opt-in through the atelier and disabled by quiet aura/reduced motion. Continuous heartbeat vibration is deliberately avoided.
