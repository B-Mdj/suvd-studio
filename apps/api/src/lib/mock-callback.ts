import { env, waitUntil } from "cloudflare:workers";

/** Stands in for QPay's payment notification, after the response has been sent. */
export function scheduleMockCallback(url: string, delayMs: number): void {
  waitUntil(sendAfter(url, delayMs));
}

async function sendAfter(url: string, delayMs: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  try {
    // Through a service binding: Workers cannot fetch their own workers.dev address.
    const response = await env.SELF.fetch(url, { method: "POST" });
    if (!response.ok) console.error("Mock QPay callback responded", response.status);
  } catch (error) {
    // The browser's polling still confirms the payment.
    console.error("Mock QPay callback failed", error);
  }
}
