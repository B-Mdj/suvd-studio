import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { dispose, env } from "../test/cloudflare-workers";
import { hold, resetDb } from "../test/db";
import { HOLD_MS } from "./appointment-sql";
import { cancelIfActive, confirmPayment, findByReference } from "./appointment-status-repo";
import { findBooked } from "./appointments-repo";

const start = new Date("2030-06-01T04:00:00Z");
const after = (ms: number): Date => new Date(start.getTime() + ms);
const late = after(HOLD_MS + 1_000);

beforeEach(resetDb);
afterAll(dispose);

async function holdOrFail(...args: Parameters<typeof hold>): Promise<string> {
  const reference = await hold(...args);
  if (!reference) throw new Error("The slot was not free");
  return reference;
}

describe("confirming a payment", () => {
  it("confirms while the hold is valid", async () => {
    const reference = await holdOrFail(start);
    expect(await confirmPayment(reference, "p1", after(60_000))).toBe("PAID");
    expect(await findByReference(reference)).toMatchObject({
      refundStatus: "NONE",
      paymentId: "p1",
    });
  });

  it("confirms after the hold if nobody took the slot", async () => {
    const reference = await holdOrFail(start);
    expect(await confirmPayment(reference, "p1", late)).toBe("PAID");
  });

  it.each([
    ["the same time", "14:00", 60],
    ["an earlier, longer visit", "12:30", 120],
    ["a later, overlapping visit", "14:30", 60],
  ])("owes a refund if %s was booked since", async (_, startTime, durationMin) => {
    const reference = await holdOrFail(start);
    const newer = await holdOrFail(late, { startTime, durationMin });
    expect(await confirmPayment(reference, "p1", late)).toBe("PAYMENT_AFTER_EXPIRY");
    expect(await findByReference(reference)).toMatchObject({ refundStatus: "DUE" });
    // The newer booking is untouched.
    expect(await confirmPayment(newer, "p2", late)).toBe("PAID");
  });

  it.each([
    ["back to back", { startTime: "15:00" }],
    ["with someone else", { stylistId: "temuulen" as const }],
    ["on another day", { date: "2030-06-06" }],
  ])("still confirms late if the newer booking is %s", async (_, changes) => {
    const reference = await holdOrFail(start);
    await holdOrFail(late, changes);
    expect(await confirmPayment(reference, "p1", late)).toBe("PAID");
  });

  it("gives the slot to the first payment when both holds have lapsed", async () => {
    const first = await holdOrFail(start);
    const second = await holdOrFail(late);
    const later = after(3 * HOLD_MS);
    expect(await confirmPayment(first, "p1", later)).toBe("PAID");
    expect(await confirmPayment(second, "p2", later)).toBe("PAYMENT_AFTER_EXPIRY");
  });

  it("records a payment once, even when reported twice at the same moment", async () => {
    const reference = await holdOrFail(start);
    const results = await Promise.all([
      confirmPayment(reference, "p1", start),
      confirmPayment(reference, "p1", start),
    ]);
    expect(results.filter(Boolean)).toEqual(["PAID"]);
    expect(await confirmPayment(reference, "p2", late)).toBeNull();
    expect(await findByReference(reference)).toMatchObject({ status: "PAID", paymentId: "p1" });
  });

  it("leaves a booking alone that the previous API version marked as paid", async () => {
    const reference = await holdOrFail(start);
    // During a deploy the old code runs on the new table, and does not set paid_at.
    await env.DB.prepare("UPDATE appointments SET status = 'PAID'").run();
    expect(await confirmPayment(reference, "p1", late)).toBeNull();
    expect(await findByReference(reference)).toMatchObject({ status: "PAID" });
  });

  it("never lets a late payment and a new booking both keep the slot", { timeout: 30_000 }, async () => {
    for (let round = 0; round < 25; round += 1) {
      const date = `2030-07-${String(round + 1).padStart(2, "0")}`;
      const reference = await holdOrFail(start, { date });
      const pay = () => confirmPayment(reference, "p1", late);
      const book = () => hold(late, { date });
      // Alternate which one is sent first.
      if (round % 2 === 0) await Promise.all([pay(), book()]);
      else await Promise.all([book(), pay()]);
      expect(await findBooked(["nomin"], date, late)).toHaveLength(1);
    }
  });
});

describe("cancelling", () => {
  it("frees the slot", async () => {
    const reference = await holdOrFail(start);
    await confirmPayment(reference, "p1", start);
    expect(await hold(start)).toBeNull();
    expect(await cancelIfActive(reference, true, start)).toMatchObject({
      status: "CANCELLED",
      refundStatus: "DUE",
    });
    expect(await hold(start)).not.toBeNull();
  });

  it("only succeeds once", async () => {
    const reference = await holdOrFail(start);
    await confirmPayment(reference, "p1", start);
    const results = await Promise.all([
      cancelIfActive(reference, true, start),
      cancelIfActive(reference, true, start),
    ]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("owes a refund for a payment that arrives after an unpaid booking was cancelled", async () => {
    const reference = await holdOrFail(start);
    expect(await cancelIfActive(reference, true, start)).toMatchObject({ refundStatus: "NONE" });
    expect(await confirmPayment(reference, "p1", start)).toBe("CANCELLED");
    expect(await findByReference(reference)).toMatchObject({ refundStatus: "DUE" });
  });

  it("does nothing once the hold has lapsed", async () => {
    const reference = await holdOrFail(start);
    expect(await cancelIfActive(reference, true, late)).toBeNull();
  });
});
