import type { AppointmentStatus } from "@suvd/shared";
import { useEffect, useEffectEvent, useState } from "react";
import { checkPayment } from "@/lib/api";

const POLL_INTERVAL_MS = 2_000;
const RATE_LIMITED_INTERVAL_MS = 10_000;
const FAILURES_BEFORE_WARNING = 2;

export type SettledStatus = Exclude<AppointmentStatus, "PENDING">;

/** Checks the invoice until it is settled. Returns whether the checks keep failing. */
export function usePaymentPolling(
  invoiceId: string,
  active: boolean,
  onSettled: (status: SettledStatus) => void,
): boolean {
  const [failures, setFailures] = useState(0);
  const handleSettled = useEffectEvent(onSettled);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    const poll = async (): Promise<void> => {
      const result = await checkPayment({ invoiceId }, controller.signal);
      if (controller.signal.aborted) return;
      if (result.ok && result.data.status !== "PENDING") {
        handleSettled(result.data.status);
        return;
      }
      if (!result.ok && result.failure.kind === "rateLimited") {
        // The API is fine and only asks us to slow down, so this is not a failure.
        schedule(RATE_LIMITED_INTERVAL_MS);
        return;
      }
      setFailures((count) => (result.ok ? 0 : count + 1));
      schedule();
    };
    const schedule = (delay = POLL_INTERVAL_MS): void => {
      timer = setTimeout(() => void poll(), delay);
    };

    schedule();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [invoiceId, active]);

  return failures >= FAILURES_BEFORE_WARNING;
}
