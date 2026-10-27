/**
 * Centralized sliding-window rate limiter for AntherXH API endpoints.
 * Protects login, registration, file uploads, chat queries, and data submissions.
 */

interface RateLimitEntry {
  timestamps: number[];
}

class SlidingWindowRateLimiter {
  private store = new Map<string, RateLimitEntry>();
  private windowMs: number;
  private maxRequests: number;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(maxRequests: number, windowMs: number = 60 * 1000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;

    // Periodic cleanup of stale records every 5 minutes
    if (typeof setInterval !== 'undefined') {
      this.cleanupInterval = setInterval(() => {
        const now = Date.now();
        this.store.forEach((record, key) => {
          record.timestamps = record.timestamps.filter((ts) => now - ts < this.windowMs);
          if (record.timestamps.length === 0) {
            this.store.delete(key);
          }
        });
      }, 5 * 60 * 1000);

      // Unref timer so it doesn't prevent process termination in tests/builds
      if (this.cleanupInterval && typeof this.cleanupInterval.unref === 'function') {
        this.cleanupInterval.unref();
      }
    }
  }

  public check(key: string): { allowed: boolean; remaining: number; resetSeconds: number; error?: string } {
    const now = Date.now();
    let record = this.store.get(key);

    if (!record) {
      record = { timestamps: [] };
      this.store.set(key, record);
    }

    // Retain only timestamps within the current window
    record.timestamps = record.timestamps.filter((ts) => now - ts < this.windowMs);

    if (record.timestamps.length >= this.maxRequests) {
      const oldest = record.timestamps[0];
      const resetSeconds = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      return {
        allowed: false,
        remaining: 0,
        resetSeconds,
        error: `Rate limit exceeded. Maximum ${this.maxRequests} requests per minute. Try again in ${resetSeconds}s.`,
      };
    }

    record.timestamps.push(now);
    const remaining = this.maxRequests - record.timestamps.length;
    return {
      allowed: true,
      remaining,
      resetSeconds: Math.ceil(this.windowMs / 1000),
    };
  }

  public reset(key: string): void {
    this.store.delete(key);
  }
}

// Dedicated Rate Limiters
export const loginLimiter = new SlidingWindowRateLimiter(10, 60 * 1000); // 10 login attempts / min
export const registerLimiter = new SlidingWindowRateLimiter(5, 60 * 1000); // 5 registrations / min
export const uploadLimiter = new SlidingWindowRateLimiter(15, 60 * 1000); // 15 file uploads / min
export const chatLimiter = new SlidingWindowRateLimiter(25, 60 * 1000); // 25 chat prompts / min
export const apiGeneralLimiter = new SlidingWindowRateLimiter(60, 60 * 1000); // 60 general API calls / min

/**
 * Extracts a best-effort client IP address from standard request headers.
 */
export function getClientIp(req: Request): string {
  const headers = req.headers;
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }
  return '127.0.0.1';
}
