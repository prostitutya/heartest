import { describe, expect, it } from 'vitest';
import { exportRewardPlan, rewardPreset, validateRewardPlan } from '@/locket/reward-routing';
const wallet = `0:${'1'.repeat(64)}`;
describe('Reward routing plans', () => {
  it('allocates developer rewards only to the developer in its preset', () => { const plan = rewardPreset('developer'); expect([plan.developerPercent, plan.buybackPercent, plan.playersPercent]).toEqual([100, 0, 0]); });
  it('requires splits to total exactly 100%', () => { expect(validateRewardPlan({ ...rewardPreset('split'), developerPercent: 41, developerWallet: wallet, tokenAddress: wallet, playersPool: wallet })).toContain('Shares must total 100%.'); });
  it('rejects fractional or negative shares', () => { for (const value of [-1, 1.5, 101, NaN]) expect(validateRewardPlan({ ...rewardPreset('developer'), developerPercent: value, developerWallet: wallet })).toContain('Shares must be whole percentages from 0 to 100.'); });
  it('requires valid addresses only for nonzero destinations', () => { expect(validateRewardPlan({ ...rewardPreset('developer'), developerWallet: wallet })).toEqual([]); expect(validateRewardPlan(rewardPreset('developer'))).toContain('Enter a valid mainnet developer wallet.'); });
  it('exports design-only plans without any live execution flag', () => { const result = JSON.parse(exportRewardPlan({ ...rewardPreset('players'), playersPool: wallet })); expect(result.status).toBe('design-only'); expect(result.funding).toBe('developer-owned or explicitly consented GRAM only'); expect(result.playersPercent).toBe(100); });
  it('cannot export an invalid plan', () => { expect(() => exportRewardPlan(rewardPreset('buyback'))).toThrow('token contract'); });
});
