import { createServerFn } from '@tanstack/react-start';
import { setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { verifyTelegramData } from './telegram-verification';

export const checkTelegramLaunch = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => z.object({ initData: z.string().max(16384) }).parse(input))
  .handler(async ({ data }) => {
    setResponseHeader('Cache-Control', 'no-store');
    const token = process.env['TELEGRAM_BOT_TOKEN'];
    if (!token) return { status: 'unconfigured' as const, expiresAt: 0 };
    const result = await verifyTelegramData(data.initData, token, Math.floor(Date.now() / 1000));
    return result ? { status: 'verified' as const, expiresAt: result.expiresAt } : { status: 'rejected' as const, expiresAt: 0 };
  });
