/** Central config for the Locket Heart Protocol. Override any field via props or by editing here. */
export const LOCKET_JETTON = "EQBSgq-9i6aJhO1HKUK6BcrvuXIs5i4gN4_E2rukQ41gQtqq";

/**
 * Address of the deployed Locket Heart vault contract.
 * Empty string = demo vault: lock/claim/withdraw are simulated locally so the UI can be explored
 * before the contract ships. Set it (or VITE_LOCKET_VAULT) to select live mode; audited read/write adapters are still required.
 */
export const LOCKET_VAULT: string = import.meta.env["VITE_LOCKET_VAULT"] ?? "";

export const DEFAULT_MIN_USD = 5;
export const TONAPI = "https://tonapi.io/v2";
export const LOCKET_DECIMALS_FALLBACK = 9;
/** Demo-mode reward rate: GRAM per LOCKET per day. */
export const DEMO_GRAM_PER_LOCKET_DAY = 0.0042;

export const isDemoVault = () => LOCKET_VAULT.length === 0;

/** Cosmetic discovery only. Sources must be checked before adding an address.
 * REDO: https://github.com/tonkeeper/ton-assets/blob/main/jettons/REDO.yaml
 * Utyas and plush/gift collections are intentionally not guessed from their names.
 * Use canonical raw TON addresses (workchain:64 hex characters).
 */
export const IDENTITY_ASSETS: {
  redoJetton: string;
  utyasJetton: string;
  redoPlushCollections: readonly string[];
  utyaCollections: readonly string[];
  telegramCollections: readonly string[];
  heartLocketCollections: readonly string[];
  scaredCatCollections: readonly string[];
  skittyCollections: readonly string[];
  snoopDoggCollections: readonly string[];
} = {
  redoJetton: "0:59fdc69f3f20ebe4a513b3468dc61d194c3864a4464e3662c903648d1a52e6e0",
  utyasJetton: "",
  redoPlushCollections: [],
  utyaCollections: [],
  telegramCollections: [],
  heartLocketCollections: [],
  scaredCatCollections: [],
  skittyCollections: [],
  snoopDoggCollections: [],
};
