import { completeWithGemini } from './gemini';
import { completeWithGroq } from './groq';

export type Provider = 'gemini' | 'groq';

const TIMEOUT_MS = 8000;
const RETRY_DELAY_MS = 500;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('TIMEOUT')), ms);
    if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
      timer.unref();
    }
  });

  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

async function tryProvider(provider: Provider, prompt: string): Promise<string> {
  switch (provider) {
    case 'gemini':
      return withTimeout(completeWithGemini(prompt), TIMEOUT_MS);
    case 'groq':
      return withTimeout(completeWithGroq(prompt), TIMEOUT_MS);
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

function logProviderFailure(provider: Provider, attempt: number, error: unknown): void {
  const message = error instanceof Error ? error.message.slice(0, 200) : 'unknown error';
  console.warn(
    JSON.stringify({
      event: 'provider_failure',
      provider,
      attempt: attempt + 1,
      error: message,
    })
  );
}

export async function complete(prompt: string): Promise<{ text: string; provider: Provider }> {
  const primary = (process.env.LLM_PRIMARY as Provider) || 'gemini';
  const fallback: Provider = primary === 'gemini' ? 'groq' : 'gemini';
  
  let lastError: Error | null = null;
  let primaryRateLimited = false;
  
  // Try primary provider with 1 retry
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const text = await tryProvider(primary, prompt);
      if (text && text.trim()) {
        return { text, provider: primary };
      }
      throw new Error('Empty response');
    } catch (error) {
      lastError = error as Error;
      logProviderFailure(primary, attempt, error);
      // If rate limited (429), don't retry primary, go to fallback
      if (error instanceof Error && (error.message.includes('429') || error.message.includes('rate limit'))) {
        primaryRateLimited = true;
        break;
      }
      // If not the last attempt, wait and retry
      if (attempt === 0) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
  }

  // Respect the rate-limit backoff before switching providers.
  if (primaryRateLimited) {
    await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
  }
  
  // Try fallback provider with 1 retry
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const text = await tryProvider(fallback, prompt);
      if (text && text.trim()) {
        return { text, provider: fallback };
      }
      throw new Error('Empty response');
    } catch (error) {
      lastError = error as Error;
      logProviderFailure(fallback, attempt, error);
      if (attempt === 0) {
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
  }
  
  throw lastError || new Error('All providers failed');
}