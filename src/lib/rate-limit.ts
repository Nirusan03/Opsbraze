const MAX_TRACKED_KEYS = 10_000;

/**
 * Sliding-window limiter held in memory. Each server instance counts on its
 * own, which is enough to protect a demo. Use Redis or similar for hard limits.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return function check(key: string): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);

    if (recent.length >= limit) {
      hits.set(key, recent);
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000)),
      };
    }

    recent.push(now);
    // Re-insert so the Map stays ordered by last use and the oldest key drops first.
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > MAX_TRACKED_KEYS) {
      const oldest = hits.keys().next().value;
      if (oldest !== undefined) hits.delete(oldest);
    }
    return { allowed: true };
  };
}

/** Client IP as reported by the hosting platform's proxy (Vercel sets both headers). */
export function getClientIp(headers: Headers): string {
  return (
    headers.get("x-real-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
