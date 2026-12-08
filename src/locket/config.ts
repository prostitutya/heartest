/** Central config for the Locket Heart Protocol. Override any field via props or by editing here. */
export const LOCKET_JETTON = "EQBSgq-9i6aJhO1HKUK6BcrvuXIs5i4gN4_E2rukQ41gQtqq";

/**
 * Address of the deployed Locket Heart vault contract.
 * Empty string = demo vault: lock/claim/withdraw are simulated locally so the UI can be explored
 * before the contract ships. Set it (or VITE_LOCKET_VAULT) to switch every action on-chain.
 */
export const LOCKET_VAULT: string = import.meta.env["VITE_LOCKET_VAULT"] ?? "";

export const DEFAULT_MIN_USD = 5;
export const TONAPI = "https://tonapi.io/v2";
export const LOCKET_DECIMALS_FALLBACK = 9;
/** Demo-mode reward rate: GRAM per LOCKET per day. */
export const DEMO_GRAM_PER_LOCKET_DAY = 0.0042;

export const isDemoVault = () => LOCKET_VAULT.length === 0;
