import { webcrypto } from 'node:crypto';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { verifyTelegramData } from '@/locket/telegram-verification';
const token = 'fixture-only-not-a-real-bot-token';
const now = 1800000000;
beforeAll(() => vi.stubGlobal('crypto', webcrypto));
async function signed(authDate = now) {
  const params = new URLSearchParams({ auth_date: String(authDate), user: JSON.stringify({ id: 12345, first_name: 'Fixture' }), query_id: 'fixture' });
  const sign = async (bytes: Uint8Array, value: string) => {
    const key = await webcrypto.subtle.importKey('raw', bytes as BufferSource, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return new Uint8Array(await webcrypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)));
  };
  const secret = await sign(new TextEncoder().encode('WebAppData'), token);
  const check = [...params.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([k,v]) => `${k}=${v}`).join('\n');
  const hash = await sign(secret, check);
  params.set('hash', [...hash].map((byte) => byte.toString(16).padStart(2, '0')).join(''));
  return params.toString();
}
describe('Signed Telegram launch', () => {
  it('accepts the correct signature and signed user ID', async () => { expect(await verifyTelegramData(await signed(), token, now)).toEqual({ userId: 12345, expiresAt: now + 300 }); });
  it('rejects payload tampering', async () => { const data = new URLSearchParams(await signed()); data.set('user', '{"id":999}'); expect(await verifyTelegramData(data.toString(), token, now)).toBeNull(); });
  it('rejects a wrong bot token', async () => { expect(await verifyTelegramData(await signed(), 'wrong-fixture-token', now)).toBeNull(); });
  it('rejects data older than five minutes', async () => { expect(await verifyTelegramData(await signed(now - 301), token, now)).toBeNull(); });
  it('rejects data more than thirty seconds in the future', async () => { expect(await verifyTelegramData(await signed(now + 31), token, now)).toBeNull(); });
  it('rejects duplicate signed fields', async () => { expect(await verifyTelegramData(`${await signed()}&auth_date=${now}`, token, now)).toBeNull(); });
  it('rejects missing data', async () => { expect(await verifyTelegramData('', token, now)).toBeNull(); });
});
