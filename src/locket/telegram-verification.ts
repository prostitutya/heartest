/** Pure Web Crypto verification; no storage, sessions, or wallet authorization. */
async function hmac(key: Uint8Array, value: string): Promise<ArrayBuffer> {
  const imported = await crypto.subtle.importKey('raw', key as BufferSource, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', imported, new TextEncoder().encode(value));
}
export async function verifyTelegramData(initData: string, botToken: string, nowSeconds: number): Promise<{ userId: number; expiresAt: number } | null> {
  if (!initData || initData.length > 16384 || !botToken) return null;
  const params = new URLSearchParams(initData);
  const keys = [...params.keys()];
  if (new Set(keys).size !== keys.length) return null;
  const hash = params.get('hash') ?? '';
  if (!/^[a-f0-9]{64}$/i.test(hash)) return null;
  const authDate = Number(params.get('auth_date'));
  if (!Number.isSafeInteger(authDate) || authDate <= 0 || authDate > nowSeconds + 30 || nowSeconds - authDate > 300) return null;
  params.delete('hash');
  const check = [...params.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key, value]) => `${key}=${value}`).join('\n');
  const secret = await hmac(new TextEncoder().encode('WebAppData'), botToken);
  const digest = new Uint8Array(await hmac(new Uint8Array(secret), check));
  let difference = 0;
  for (let i = 0; i < digest.length; i++) difference |= (digest[i] ?? 0) ^ parseInt(hash.slice(i * 2, i * 2 + 2), 16);
  if (difference !== 0) return null;
  try {
    const user: unknown = JSON.parse(params.get('user') ?? 'null');
    if (!user || typeof user !== 'object' || !('id' in user) || typeof user.id !== 'number' || !Number.isSafeInteger(user.id) || user.id <= 0) return null;
    return { userId: user.id, expiresAt: authDate + 300 };
  } catch { return null; }
}
