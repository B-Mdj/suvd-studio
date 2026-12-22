import { useEffect, useEffectEvent, useState } from "react";
import { checkPayment } from "@/lib/api";

const POLL_INTERVAL_MS = 2_000;
const FAILURES_BEFORE_WARNING = 2;

/** Checks the invoice until it is paid. Returns whether the checks keep failing. */
export function usePaymentPolling(invoiceId: string, active: boolean, onPaid: () => void): boolean {
  const [failures, setFailures] = useState(0);
  const handlePaid = useEffectEvent(onPaid);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    const poll = async (): Promise<void> => {
      const result = await checkPayment({ invoiceId }, controller.signal);
      if (controller.signal.aborted) return;
      if (result.ok && result.data.status === "PAID") {
        handlePaid();
        return;
      }
      setFailures((count) => (result.ok ? 0 : count + 1));
      schedule();
    };
    const schedule = (): void => {
      timer = setTimeout(() => void poll(), POLL_INTERVAL_MS);
    };

    schedule();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [invoiceId, active]);

  return failures >= FAILURES_BEFORE_WARNING;
}
