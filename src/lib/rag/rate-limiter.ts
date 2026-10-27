/**
 * In-memory sliding-window rate limiter for Ask AntherXH.
 * Limits users/IPs to 25 requests per minute.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 25; // 25 queries per minute per client

// Auto cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  rateLimitStore.forEach((record, key) => {
    record.timestamps = record.timestamps.filter((ts) => now - ts < WINDOW_MS);
    if (record.timestamps.length === 0) {
      rateLimitStore.delete(key);
    }
  });
}, 5 * 60 * 1000);

export interface RateLimitCheckResult {
  allowed: boolean;
  remaining: number;
  resetSeconds: number;
  error?: string;
}

export function checkRateLimit(clientId: string): RateLimitCheckResult {
  const now = Date.now();
  let record = rateLimitStore.get(clientId);

  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(clientId, record);
  }

  // Filter out timestamps outside the active window
  record.timestamps = record.timestamps.filter((ts) => now - ts < WINDOW_MS);

  if (record.timestamps.length >= MAX_REQUESTS) {
    const oldest = record.timestamps[0];
    const resetSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      resetSeconds,
      error: `Rate limit exceeded. Maximum ${MAX_REQUESTS} requests per minute. Please retry in ${resetSeconds}s.`,
    };
  }

  record.timestamps.push(now);
  const remaining = MAX_REQUESTS - record.timestamps.length;
  return {
    allowed: true,
    remaining,
    resetSeconds: Math.ceil(WINDOW_MS / 1000),
  };
}

export const MAX_INPUT_LENGTH = 1000;

export function validateChatInput(prompt: string): { valid: boolean; error?: string } {
  if (!prompt || typeof prompt !== 'string') {
    return { valid: false, error: 'Question cannot be empty.' };
  }
  const trimmed = prompt.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Question cannot be blank.' };
  }
  if (trimmed.length > MAX_INPUT_LENGTH) {
    return {
      valid: false,
      error: `Input length (${trimmed.length} characters) exceeds safety limit of ${MAX_INPUT_LENGTH} characters.`,
    };
  }
  return { valid: true };
}
