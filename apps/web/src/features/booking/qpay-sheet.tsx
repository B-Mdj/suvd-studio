import { formatMNT } from "@suvd/shared";
import { useEffect, useRef } from "react";
import type { BookingText } from "@/content/types";
import type { Hold, PaymentRejection } from "./booking-state";
import { QpayStatus } from "./qpay-status";
import { QpayWaiting } from "./qpay-waiting";
import { usePaymentPolling } from "./use-payment-polling";
import type { SettledStatus } from "./use-payment-polling";

interface QpaySheetProps {
  hold: Hold;
  payment: "waiting" | "paid" | PaymentRejection;
  text: BookingText["qpay"];
  onSettled: (status: SettledStatus) => void;
  /** Cancels, or moves on from the result. */
  onLeave: () => void;
}

const sheet =
  "sheet-rise max-h-full overflow-y-auto overscroll-contain rounded-t-md bg-paper px-6 pt-[22px] pb-[26px] text-ink";
const heading = "text-[15px] font-semibold tracking-[0.01em] outline-none";
const leaveButton =
  "sticky bottom-0 min-h-12 w-full self-end rounded-[2px] bg-wine text-[15px] font-semibold text-paper";

export function QpaySheet({ hold, payment, text, onSettled, onLeave }: QpaySheetProps) {
  const { appointment } = hold;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isWaiting = payment === "waiting";
  const hasTrouble = usePaymentPolling(appointment.invoiceId, isWaiting, onSettled);

  // Again once settled, because the cancel button that may have had focus is gone.
  // Without scrolling at first, because the sheet is still rising from below the dialog.
  useEffect(() => headingRef.current?.focus({ preventScroll: isWaiting }), [isWaiting]);

  return (
    <div className="absolute inset-0 flex flex-col justify-end bg-[rgba(30,8,14,0.72)]">
      <div role="dialog" aria-modal aria-labelledby="qpay-heading" className={sheet}>
        <div className="flex min-h-11 items-center justify-between">
          <h2 id="qpay-heading" ref={headingRef} tabIndex={-1} className={heading}>
            QPay
          </h2>
          {isWaiting && (
            <button
              type="button"
              onClick={onLeave}
              className="min-h-11 px-1 text-sm text-wine"
            >
              <span className="grow-underline pb-0.5">{text.cancel}</span>
            </button>
          )}
        </div>
        {/* The result covers the QR code, which keeps its space so that the sheet does not jump. */}
        <div className="grid *:[grid-area:1/1]">
          <div className={isWaiting ? "pb-14" : "invisible pb-14"}>
            <QpayWaiting appointment={appointment} text={text} />
          </div>
          <QpayStatus
            payment={payment}
            hasTrouble={hasTrouble}
            amount={formatMNT(appointment.deposit)}
            reference={appointment.reference}
            text={text}
          />
          {!isWaiting && (
            <button type="button" onClick={onLeave} className={leaveButton}>
              {payment === "paid" ? text.view : text.newTime}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
