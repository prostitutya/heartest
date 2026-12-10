import { demoVault } from "./protocol";

/** Until audited vault get-methods are integrated, do not fabricate production reads. */
export async function readProtocolPosition(owner: string, demo: boolean) {
  if (!demo) throw new Error("Live vault position is not connected yet.");
  return demoVault.position(owner);
}

export async function readProtocolStats(owner: string, demo: boolean) {
  if (!demo) throw new Error("Live protocol statistics are not connected yet.");
  return demoVault.stats(owner || null);
}