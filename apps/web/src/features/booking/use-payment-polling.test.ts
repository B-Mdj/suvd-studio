// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkPayment } from "@/lib/api";
import type { ApiFailure } from "@/lib/api";
import { usePaymentPolling } from "./use-payment-polling";

vi.mock("@/lib/api");
const check = vi.mocked(checkPayment);

const pending = { ok: true, data: { status: "PENDING" } } as const;
const fail = (failure: ApiFailure) => ({ ok: false, failure }) as const;

beforeEach(() => {
  vi.useFakeTimers();
  check.mockReset().mockResolvedValue(pending);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

function start(active = true) {
  const onSettled = vi.fn();
  const hook = renderHook((props) => usePaymentPolling("inv", props.active, onSettled), {
    initialProps: { active },
  });
  return { ...hook, onSettled };
}

describe("usePaymentPolling", () => {
  it("checks every 2 seconds while the payment is pending", async () => {
    const { onSettled } = start();
    expect(check).not.toHaveBeenCalled();
    await wait(6_000);
    expect(check).toHaveBeenCalledTimes(3);
    expect(check).toHaveBeenCalledWith({ invoiceId: "inv" }, expect.any(AbortSignal));
    expect(onSettled).not.toHaveBeenCalled();
  });

  it.each(["PAID", "PAYMENT_AFTER_EXPIRY", "CANCELLED"] as const)(
    "reports %s once and stops",
    async (status) => {
      check.mockResolvedValueOnce(pending).mockResolvedValue({ ok: true, data: { status } });
      const { onSettled } = start();
      await wait(20_000);
      expect(onSettled.mock.calls).toEqual([[status]]);
      expect(check).toHaveBeenCalledTimes(2);
    },
  );

  it("warns after two failures in a row, and recovers", async () => {
    check
      .mockResolvedValueOnce(fail({ kind: "network" }))
      .mockResolvedValueOnce(fail({ kind: "network" }));
    const { result } = start();
    await wait(2_000);
    expect(result.current).toBe(false);
    await wait(2_000);
    expect(result.current).toBe(true);
    await wait(2_000);
    expect(result.current).toBe(false);
  });

  it("slows down without a warning when rate limited", async () => {
    check.mockResolvedValue(fail({ kind: "rateLimited" }));
    const { result } = start();
    await wait(2_000);
    await wait(9_000);
    expect(check).toHaveBeenCalledTimes(1);
    await wait(11_000);
    expect(check).toHaveBeenCalledTimes(3);
    expect(result.current).toBe(false);
  });

  it("does nothing while inactive, and stops when it becomes inactive", async () => {
    const { rerender } = start(false);
    await wait(4_000);
    expect(check).not.toHaveBeenCalled();
    rerender({ active: true });
    await wait(2_000);
    rerender({ active: false });
    await wait(10_000);
    expect(check).toHaveBeenCalledTimes(1);
  });

  it("ignores an answer that arrives after unmounting", async () => {
    let answer: (result: { ok: true; data: { status: "PAID" } }) => void = () => undefined;
    check.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { unmount, onSettled } = start();
    await wait(2_000);
    unmount();
    expect(check.mock.calls[0]?.[1]?.aborted).toBe(true);
    answer({ ok: true, data: { status: "PAID" } });
    await wait(10_000);
    expect(onSettled).not.toHaveBeenCalled();
    expect(check).toHaveBeenCalledTimes(1);
  });
});
