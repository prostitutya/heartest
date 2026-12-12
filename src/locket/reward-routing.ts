import { canonicalAddress } from './identity';

export type RewardPreset = 'developer' | 'buyback' | 'players' | 'split';
export interface RewardPlan {
  preset: RewardPreset;
  developerPercent: number;
  buybackPercent: number;
  playersPercent: number;
  developerWallet: string;
  tokenAddress: string;
  playersPool: string;
}
export function rewardPreset(preset: RewardPreset): RewardPlan {
  return { preset, developerPercent: preset === 'developer' ? 100 : preset === 'split' ? 40 : 0,
    buybackPercent: preset === 'buyback' ? 100 : preset === 'split' ? 30 : 0,
    playersPercent: preset === 'players' ? 100 : preset === 'split' ? 30 : 0,
    developerWallet: '', tokenAddress: '', playersPool: '' };
}
/** Export only: this never redirects a user's existing GRAM entitlement. */
export function validateRewardPlan(plan: RewardPlan): string[] {
  const errors: string[] = [];
  const shares = [plan.developerPercent, plan.buybackPercent, plan.playersPercent];
  if (shares.some((v) => !Number.isInteger(v) || v < 0 || v > 100)) errors.push('Shares must be whole percentages from 0 to 100.');
  if (shares.reduce((a, b) => a + b, 0) !== 100) errors.push('Shares must total 100%.');
  if (plan.developerPercent > 0 && !canonicalAddress(plan.developerWallet)) errors.push('Enter a valid mainnet developer wallet.');
  if (plan.buybackPercent > 0 && !canonicalAddress(plan.tokenAddress)) errors.push('Enter a valid mainnet token contract.');
  if (plan.playersPercent > 0 && !canonicalAddress(plan.playersPool)) errors.push('Enter a valid mainnet player reward pool.');
  return errors;
}
export function exportRewardPlan(plan: RewardPlan) {
  const errors = validateRewardPlan(plan);
  if (errors.length) throw new Error(errors.join(' '));
  return JSON.stringify({ version: 1, status: 'design-only', funding: 'developer-owned or explicitly consented GRAM only',
    execution: 'requires audited router, token allowlist, quote and slippage limits, user consent', ...plan }, null, 2);
}
