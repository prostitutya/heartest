import { describe, expect, it } from "vitest";
import { evaluateGate, tonForUsd } from "@/locket/gate";

const base = { connected: true, loading: false, error: false, minUsd: 5 };
describe("Heart Gate", () => {
  it("passes at exactly the $5 minimum", () => expect(evaluateGate({ ...base, usdValue: 5 })).toBe("passed"));
  it("blocks below the minimum", () => expect(evaluateGate({ ...base, usdValue: 4.99 })).toBe("insufficient"));
  it("respects a custom minimum", () => expect(evaluateGate({ ...base, minUsd: 20, usdValue: 10 })).toBe("insufficient"));
  it("needs a wallet", () => expect(evaluateGate({ ...base, connected: false, usdValue: 100 })).toBe("disconnected"));
  it("quotes TON for $5 with a 3% buffer", () => expect(tonForUsd(5, 2.5)).toBe(2.06));
});
