import { createServer } from "node:http";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "./app";
import { makeCallbackUrl } from "./lib/callback-url";
import { scheduleMockCallback } from "./lib/mock-callback";
import { findByReference } from "./services/appointment-status-repo";
import { qpay } from "./services/payment-provider";
import { background, dispose, env, limiters, self } from "./test/cloudflare-workers";
import { hold, resetDb, setColumn } from "./test/db";

const server = createServer(app);
const phone = "9911 2233";
const secret = env.PAYMENT_CALLBACK_SECRET;
let origin = "";

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No port");
  origin = `http://127.0.0.1:${address.port}`;
});
beforeEach(resetDb);
afterEach(() => {
  limiters.exhausted.clear();
  limiters.keys.length = 0;
  vi.restoreAllMocks();
});
afterAll(async () => {
  server.close();
  await dispose();
});

async function post(
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<{ status: number; body: unknown }> {
  const response = await fetch(`${origin}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text.startsWith("{") ? JSON.parse(text) : text };
}

/** Holds a slot whose mock invoice was "created" long ago, so it already counts as paid. */
async function holdWithInvoice(date = "2030-06-05"): Promise<string> {
  const reference = await hold(new Date(), { date });
  if (!reference) throw new Error("The slot was not free");
  await setColumn(reference, "invoice_id", `demo_0_${reference}`);
  return reference;
}

async function holdAndPay(date?: string): Promise<string> {
  const reference = await holdWithInvoice(date);
  await post("/payments/check", { invoiceId: `demo_0_${reference}` });
  return reference;
}

describe("POST /payments/callback", () => {
  const callback = (reference: string, key = secret): string =>
    makeCallbackUrl(origin, reference, key).slice(origin.length);

  it("confirms the booking without the browser, and can be repeated", async () => {
    const reference = await holdWithInvoice();
    for (let attempt = 0; attempt < 2; attempt += 1) {
      expect(await post(callback(reference))).toEqual({ status: 200, body: "SUCCESS" });
    }
    expect(await findByReference(reference)).toMatchObject({ status: "PAID" });
  });

  it("rejects a wrong secret, and a token made for another booking", async () => {
    const reference = await holdWithInvoice();
    const denied = { status: 401, body: { error: "UNAUTHORIZED" } };
    expect(await post(callback(reference, "x".repeat(32)))).toEqual(denied);
    const other = new URL(callback("SV-222222"), origin);
    other.searchParams.set("reference", reference);
    expect(await post(other.pathname + other.search)).toEqual(denied);
    expect(await findByReference(reference)).toMatchObject({ status: "PENDING" });
  });

  it("does not confirm an invoice that QPay says is unpaid", async () => {
    const reference = await holdWithInvoice();
    await setColumn(reference, "invoice_id", `demo_${Date.now()}_${reference}`);
    expect((await post(callback(reference))).status).toBe(200);
    expect(await findByReference(reference)).toMatchObject({ status: "PENDING" });
  });

  it("accepts a body that is not valid JSON, and never logs it", async () => {
    const logs = (["log", "warn", "error"] as const).map((method) => vi.spyOn(console, method));
    const response = await fetch(`${origin}${callback(await holdWithInvoice())}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "payment_id=99112233",
    });
    expect(response.status).toBe(200);
    for (const log of logs) expect(log).not.toHaveBeenCalled();
  });

  it("is called by the mock QPay through the service binding", async () => {
    const reference = await holdWithInvoice();
    vi.spyOn(self, "fetch").mockImplementation((url, init) => {
      const { pathname, search } = new URL(url);
      return fetch(`${origin}${pathname}${search}`, init);
    });
    scheduleMockCallback(makeCallbackUrl(env.API_ORIGIN, reference, secret), 0);
    await Promise.all(background);
    expect(await findByReference(reference)).toMatchObject({ status: "PAID" });
  });
});

it("tells the browser when a payment came too late", async () => {
  const reference = await hold(new Date(Date.now() - 16 * 60_000));
  if (!reference) throw new Error("The slot was not free");
  await setColumn(reference, "invoice_id", "demo_0_late");
  await hold(new Date());
  const check = () => post("/payments/check", { invoiceId: "demo_0_late" });
  const expected = { status: 200, body: { status: "PAYMENT_AFTER_EXPIRY" } };
  expect(await check()).toEqual(expected);
  expect(await check()).toEqual(expected);
});

describe("rate limiting", () => {
  it.each([
    ["BOOKING_LIMITER", "/appointments"],
    ["PAYMENT_CHECK_LIMITER", "/payments/check"],
    ["MANAGE_LIMITER", "/appointments/lookup"],
    ["MANAGE_LIMITER", "/appointments/SV-222222/cancel"],
  ] as const)("%s guards %s per IP", async (limiter, path) => {
    const headers = { "cf-connecting-ip": "203.0.113.7" };
    expect((await post(path, {}, headers)).status).toBe(400);
    expect(limiters.keys).toEqual([`${limiter}:203.0.113.7`]);
    limiters.exhausted.add(limiter);
    expect(await post(path, {}, headers)).toEqual({ status: 429, body: { error: "RATE_LIMITED" } });
  });
});

describe("managing a booking", () => {
  it("finds it by reference and phone, however they are typed", async () => {
    const reference = await holdAndPay();
    const typed = { reference: ` ${reference.toLowerCase()} `, phone };
    const found = await post("/appointments/lookup", typed);
    expect(found).toMatchObject({
      status: 200,
      body: { reference, status: "PAID", cancellation: "REFUND", balance: 36_000 },
    });
    expect(JSON.stringify(found.body)).not.toContain("99112233");
  });

  it("gives the same answer for a wrong phone and an unknown reference", async () => {
    const reference = await holdAndPay();
    const missing = { status: 404, body: { error: "APPOINTMENT_NOT_FOUND" } };
    const lookup = (body: unknown) => post("/appointments/lookup", body);
    expect(await lookup({ reference, phone: "88112233" })).toEqual(missing);
    expect(await lookup({ reference: "SV-ZZZZZZ", phone })).toEqual(missing);
    expect(await post(`/appointments/${reference}/cancel`, { phone: "88112233" })).toEqual(missing);
  });

  it("refunds once with enough notice, and can be repeated", async () => {
    const refund = vi.spyOn(qpay, "refund");
    const path = `/appointments/${await holdAndPay()}/cancel`;
    const cancelled = { status: 200, body: { status: "CANCELLED", refundStatus: "DONE" } };
    expect(await post(path, { phone })).toMatchObject(cancelled);
    expect(await post(path, { phone })).toMatchObject(cancelled);
    expect(refund).toHaveBeenCalledTimes(1);
  });

  it("leaves the refund due if QPay refuses it", async () => {
    vi.spyOn(qpay, "refund").mockRejectedValue(new Error("not a card payment"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const cancelled = await post(`/appointments/${await holdAndPay()}/cancel`, { phone });
    expect(cancelled.body).toMatchObject({ status: "CANCELLED", refundStatus: "DUE" });
  });

  it("keeps the deposit within 24 hours, and refuses once the visit has started", async () => {
    const soon = new Date(Date.now() + 8 * 3_600_000 + 2 * 3_600_000).toISOString();
    const reference = await holdAndPay();
    await setColumn(reference, "date", soon.slice(0, 10));
    await setColumn(reference, "start_time", soon.slice(11, 16));
    const path = `/appointments/${reference}/cancel`;
    expect((await post("/appointments/lookup", { reference, phone })).body).toMatchObject({
      cancellation: "KEEP",
    });
    expect((await post(path, { phone })).body).toMatchObject({
      status: "CANCELLED",
      refundStatus: "NONE",
    });

    const started = await holdAndPay("2030-06-07");
    await setColumn(started, "date", "2020-01-01");
    expect(await post(`/appointments/${started}/cancel`, { phone })).toEqual({
      status: 409,
      body: { error: "CANNOT_CANCEL" },
    });
  });
});
