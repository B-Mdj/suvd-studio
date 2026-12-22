import { join } from "node:path";
import { getPlatformProxy } from "wrangler";

// Replaces "cloudflare:workers" in tests (see vitest.config.ts): a real, in-memory D1,
// with the bindings that need a deployed Worker faked.
const proxy = await getPlatformProxy<Env>({
  configPath: join(import.meta.dirname, "../../wrangler.jsonc"),
  persist: false,
});

type LimiterName = "BOOKING_LIMITER" | "PAYMENT_CHECK_LIMITER" | "MANAGE_LIMITER";

/** Limiters that currently refuse requests, and the keys each one was asked about. */
export const limiters: { exhausted: Set<LimiterName>; keys: string[] } = {
  exhausted: new Set(),
  keys: [],
};

function fakeLimiter(name: LimiterName): Pick<RateLimit, "limit"> {
  return {
    limit: ({ key }) => {
      limiters.keys.push(`${name}:${key}`);
      return Promise.resolve({ success: !limiters.exhausted.has(name) });
    },
  };
}

/** What the SELF service binding calls. */
export const self = { fetch: (url: string, init?: RequestInit) => fetch(url, init) };

export const env = {
  DB: proxy.env.DB,
  WEB_ORIGIN: "https://web.example",
  API_ORIGIN: "https://api.example",
  PAYMENT_CALLBACK_SECRET: "test-secret-that-is-32-characters-long",
  BOOKING_LIMITER: fakeLimiter("BOOKING_LIMITER"),
  PAYMENT_CHECK_LIMITER: fakeLimiter("PAYMENT_CHECK_LIMITER"),
  MANAGE_LIMITER: fakeLimiter("MANAGE_LIMITER"),
  SELF: { fetch: (url: string, init?: RequestInit) => self.fetch(url, init) },
};

export const background: Promise<unknown>[] = [];
export function waitUntil(promise: Promise<unknown>): void {
  background.push(promise);
}

export const dispose = (): Promise<void> => proxy.dispose();
