import { describe, expect, it } from "vitest";
import { IDENTITY_ASSETS, LOCKET_JETTON } from "@/locket/config";
import { canonicalAddress, resolveIdentity, soulSeed, type WalletIdentity } from "@/locket/identity";

const owner = `0:${"1".repeat(64)}`;
const empty: WalletIdentity = { jettons: [], nfts: [], warnings: [], truncated: false };
const profile = { id: 12345, first_name: "Alex", username: "heartlover", is_premium: true };

describe("Personal identity boundaries", () => {
  it("keeps a stable signature for the same Telegram identity", () => {
    expect(soulSeed("telegram:12345")).toBe(soulSeed("telegram:12345"));
    expect(soulSeed("telegram:12345")).not.toBe(soulSeed("telegram:12346"));
    expect(resolveIdentity("", profile).seed).toBe(soulSeed("telegram:12345"));
  });
  it("never treats a Telegram username or Premium flag as ownership", () => {
    expect(resolveIdentity(owner, { ...profile, username: "REDO_UTYAS" }, empty).evidence).toEqual([]);
  });
  it("detects positive LOCKET holdings using the real contract", () => {
    expect(resolveIdentity(owner, null, { ...empty, jettons: [{ address: LOCKET_JETTON, balance: "1" }] }).detected).toEqual(["heart"]);
  });
  it("rejects zero, negative, and malformed jetton balances", () => {
    for (const balance of ["0", "-1", "NaN", "1e9", "1.5"]) {
      expect(resolveIdentity(owner, null, { ...empty, jettons: [{ address: LOCKET_JETTON, balance }] }).detected).toEqual([]);
    }
  });
  it("detects REDO only by its configured contract address", () => {
    const wallet = { ...empty, jettons: [{ address: IDENTITY_ASSETS.redoJetton, balance: "123" }] };
    expect(resolveIdentity(owner, null, wallet).detected).toEqual(["rebel"]);
    expect(resolveIdentity(owner, null, { ...empty, jettons: [{ address: owner, balance: "123" }] }).detected).toEqual([]);
  });
  it("does not guess UTYAS ownership before a trusted address is configured", () => {
    expect(IDENTITY_ASSETS.utyasJetton).toBe("");
    expect(resolveIdentity(owner, null, { ...empty, jettons: [{ address: owner, balance: "100" }] }).detected).toEqual([]);
  });
  it("matches configured Utyas contracts and not token names", () => {
    expect(resolveIdentity(owner, null, { ...empty, jettons: [{ address: owner, balance: "1" }] }, { ...IDENTITY_ASSETS, utyasJetton: owner }).detected).toEqual(["utya"]);
  });
  it("checks NFT verification and owner, not a plush-looking name", () => {
    const nft = { address: `0:${"2".repeat(64)}`, owner, collection: owner, verified: false, name: "Official Redo Plush" };
    expect(resolveIdentity(owner, null, { ...empty, nfts: [nft] }).detected).toEqual([]);
    expect(resolveIdentity(owner, null, { ...empty, nfts: [{ ...nft, verified: true, owner: nft.address }] }).detected).toEqual([]);
    expect(resolveIdentity(owner, null, { ...empty, nfts: [{ ...nft, verified: true }] }).detected).toEqual(["prism"]);
    expect(resolveIdentity(owner, null, { ...empty, nfts: [{ ...nft, verified: true }] }, { ...IDENTITY_ASSETS, redoPlushCollections: [owner] }).detected).toEqual(["rebel"]);
  });
  it("does not reuse wallet ownership when disconnected", () => {
    expect(resolveIdentity("", profile, { ...empty, jettons: [{ address: LOCKET_JETTON, balance: "10" }] }).evidence).toEqual([]);
  });
  it("normalizes a known friendly mainnet address and rejects invalid checksums", () => {
    expect(canonicalAddress(LOCKET_JETTON)).toMatch(/^0:[a-f0-9]{64}$/);
    expect(canonicalAddress(LOCKET_JETTON.slice(0, -1) + "A")).toBeNull();
    expect(canonicalAddress("not-an-address")).toBeNull();
    expect(canonicalAddress(owner.toUpperCase())).toBe(owner);
  });
});