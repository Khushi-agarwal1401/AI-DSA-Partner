// In-memory idempotency store for serverless (Vercel KV would be used in production)
// This is a simple implementation; in production use Vercel KV or Upstash Redis
const idempotencyStore = new Map<string, { response: any; expires: number; lock: boolean }>();
const LOCK_TTL = 30 * 1000; // 30 seconds
const RESPONSE_TTL = 10 * 60 * 1000; // 10 minutes

export function generateIdempotencyKey(sessionId: string, turn: number): string {
  // Simple hash for demo; in production use crypto.subtle.digest
  return `${sessionId}:${turn}`;
}

export async function checkIdempotency(key: string): Promise<{ cached: any; lockAcquired: boolean } | null> {
  const now = Date.now();
  const entry = idempotencyStore.get(key);
  
  if (!entry) {
    // Acquire lock
    idempotencyStore.set(key, { response: null, expires: now + LOCK_TTL, lock: true });
    return { cached: null, lockAcquired: true };
  }
  
  // Clean up expired entries
  if (entry.expires < now) {
    idempotencyStore.delete(key);
    idempotencyStore.set(key, { response: null, expires: now + LOCK_TTL, lock: true });
    return { cached: null, lockAcquired: true };
  }
  
  // If there's a cached response, return it
  if (entry.response && !entry.lock) {
    return { cached: entry.response, lockAcquired: false };
  }
  
  // If lock is held by another request
  if (entry.lock) {
    throw new Error('CONCURRENT_REQUEST');
  }
  
  // Should not reach here
  return { cached: null, lockAcquired: true };
}

export async function storeIdempotencyResponse(key: string, response: any): Promise<void> {
  const now = Date.now();
  idempotencyStore.set(key, { response, expires: now + RESPONSE_TTL, lock: false });
}

export async function releaseIdempotencyLock(key: string): Promise<void> {
  const entry = idempotencyStore.get(key);
  if (entry) {
    entry.lock = false;
  }
}

// Remove a key that failed before a response could be stored, so a retry is
// not stuck behind a lock or served an empty cached entry.
export function clearIdempotency(key: string): void {
  idempotencyStore.delete(key);
}

// Test helper. Also useful when swapping this in-memory store for a durable one.
export function resetIdempotencyStore(): void {
  idempotencyStore.clear();
}

// Cleanup old entries periodically
const cleanupTimer: ReturnType<typeof setInterval> = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of idempotencyStore.entries()) {
    if (entry.expires < now) {
      idempotencyStore.delete(key);
    }
  }
}, 60 * 1000);

// Do not keep the Node process (or Jest) alive because of this timer.
if (typeof cleanupTimer === 'object' && cleanupTimer !== null && 'unref' in cleanupTimer) {
  cleanupTimer.unref();
}