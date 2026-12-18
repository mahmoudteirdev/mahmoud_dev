import { checkBotId } from 'botid/server';

export interface BotCheckResult {
  allowed: boolean;
  isBot: boolean;
  isVerifiedBot: boolean;
  bypassed: boolean;
}

/**
 * Verifies requests using Vercel BotID when running on Vercel or in dev mode.
 * Falls back cleanly when running outside Vercel (e.g., local `next start` or CI)
 * so self-hosted/local verification does not fail due to missing `@vercel/request-context`.
 */
export async function verifyHumanRequest(): Promise<BotCheckResult> {
  const isDev = process.env.NODE_ENV === 'development';
  const isVercelRuntime = Boolean(process.env.VERCEL);

  if (!isDev && !isVercelRuntime) {
    return {
      allowed: true,
      isBot: false,
      isVerifiedBot: false,
      bypassed: true,
    };
  }

  try {
    const verdict = await checkBotId();
    return {
      allowed: !verdict.isBot,
      isBot: verdict.isBot,
      isVerifiedBot: verdict.isVerifiedBot,
      bypassed: verdict.bypassed,
    };
  } catch (error) {
    console.warn('BotID check skipped outside Vercel context:', error);
    return {
      allowed: true,
      isBot: false,
      isVerifiedBot: false,
      bypassed: true,
    };
  }
}
