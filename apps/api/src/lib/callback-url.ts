import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * QPay can only call a fixed URL and documents no signature, so the URL authenticates
 * itself. The token is specific to one booking: a leaked URL can confirm nothing else.
 */
function sign(reference: string, secret: string): string {
  return createHmac("sha256", secret).update(reference).digest("base64url");
}

export function makeCallbackUrl(apiOrigin: string, reference: string, secret: string): string {
  const url = new URL("/payments/callback", apiOrigin);
  url.search = new URLSearchParams({ reference, token: sign(reference, secret) }).toString();
  return url.href;
}

export function isValidToken(reference: string, token: string, secret: string): boolean {
  const expected = Buffer.from(sign(reference, secret));
  const actual = Buffer.from(token);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
