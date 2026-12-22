import type { Dispatch, RefObject } from "react";
import { flushSync } from "react-dom";
import type { BookingAction, BookingState, Hold, PaymentRejection } from "./booking-state";
import type { SettledStatus } from "./use-payment-polling";

interface PaymentSheet {
  /** What the sheet shows, or null while it is closed. */
  sheet: { hold: Hold; payment: "waiting" | "paid" | PaymentRejection } | null;
  settle: (status: SettledStatus) => void;
  /** Cancels, or moves on from the result. */
  leave: () => void;
}

export function usePaymentSheet(
  { payment, hold }: BookingState,
  dispatch: Dispatch<BookingAction>,
  payButtonRef: RefObject<HTMLButtonElement | null>,
): PaymentSheet {
  const isClosed = payment === "idle" || payment === "creating";
  return {
    sheet: isClosed || !hold ? null : { hold, payment },
    settle: (status) => {
      if (status === "PAID") dispatch({ type: "paymentReceived" });
      else {
        const reason = status === "CANCELLED" ? "cancelled" : "late";
        dispatch({ type: "paymentRejected", reason });
      }
    },
    leave: () => {
      if (payment === "paid") dispatch({ type: "confirmationOpened" });
      else if (payment !== "waiting") dispatch({ type: "newTimeRequested" });
      else {
        // Flushed first: the pay button only becomes focusable once React has rendered.
        flushSync(() => dispatch({ type: "paymentCancelled" }));
        payButtonRef.current?.focus();
      }
    },
  };
}
