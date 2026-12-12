/** Explicit opt-in only; avoid vibrating continuously or outside Telegram. */
export function heartHaptic(enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const telegram = (window as Window & { Telegram?: { WebApp?: { HapticFeedback?: { impactOccurred: (style: 'light') => void } } } }).Telegram;
  try { telegram?.WebApp?.HapticFeedback?.impactOccurred('light'); } catch { /* Unsupported clients are silent. */ }
}
