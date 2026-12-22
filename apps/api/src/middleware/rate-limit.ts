import type { RequestHandler } from "express";
import { ApiError } from "../lib/api-error";

/** The period of every limiter in wrangler.jsonc. */
const PERIOD_SECONDS = 60;

/** Limits each client IP. Cloudflare counts per location, so limits are approximate. */
export function rateLimit(limiter: RateLimit): RequestHandler {
  return async (req, res, next) => {
    // Set by Cloudflare, which overwrites any value the client sends.
    const key = req.get("cf-connecting-ip") ?? "unknown";
    const { success } = await limiter.limit({ key });
    if (!success) {
      res.set("Retry-After", String(PERIOD_SECONDS));
      throw new ApiError(429, "RATE_LIMITED");
    }
    next();
  };
}
