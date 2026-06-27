import { Context, Next } from "hono";
import { AppError } from "../utils/errors";
import { RATE_LIMIT } from "../utils/constants";

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitEntry>();

function getClientIp(c: Context): string {
  const forwarded = c.req.header("cf-connecting-ip");
  if (forwarded) return forwarded;

  const xForwarded = c.req.header("x-forwarded-for");
  if (xForwarded) return xForwarded.split(",")[0]?.trim() ?? "unknown";

  return "unknown";
}

export async function rateLimit(c: Context, next: Next) {
  const ip = getClientIp(c);
  const now = Date.now();
  const isAuthRoute = c.req.path.startsWith("/api/auth");

  const windowMs = isAuthRoute
    ? RATE_LIMIT.AUTH_WINDOW_MS
    : RATE_LIMIT.WINDOW_MS;
  const maxRequests = isAuthRoute
    ? RATE_LIMIT.AUTH_MAX_REQUESTS
    : RATE_LIMIT.MAX_REQUESTS;

  const entry = store.get(ip);

  if (!entry || now > entry.resetTime) {
    store.set(ip, { count: 1, resetTime: now + windowMs });
    await next();
    return;
  }

  if (entry.count >= maxRequests) {
    throw new AppError("Too many requests, please try again later", 429);
  }

  entry.count++;
  await next();
}

export function resetRateLimitStore(): void {
  store.clear();
}
