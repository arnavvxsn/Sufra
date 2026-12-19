interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

/**
 * Lightweight server-side TTL cache to minimize Google Places API calls
 * (which account for ~85% of running cost per the feasibility plan).
 *
 * NOTE: Per Google Maps Terms, NEVER persist ratings, reviews, or photos
 * beyond short-lived caching. Only store `place_id` long-term in Postgres.
 */
export function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T, ttlSeconds = 300): void {
  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export function cacheStats() {
  let active = 0;
  const now = Date.now();
  for (const [, entry] of memoryCache.entries()) {
    if (entry.expiresAt > now) active++;
  }
  return { activeEntries: active, totalEntries: memoryCache.size };
}
