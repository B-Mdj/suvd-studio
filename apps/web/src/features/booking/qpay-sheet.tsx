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
  "max-h-full overflow-y-auto overscroll-contain rounded-t-md bg-paper px-6 pt-[22px] pb-[26px] text-ink";
const heading = "text-[15px] font-semibold tracking-[0.01em] outline-none";
const leaveButton =
  "mb-2 min-h-12 w-full rounded-[2px] bg-wine text-[15px] font-semibold text-paper";
const demoNotice =
  "mt-[18px] rounded-[2px] bg-blush px-3.5 py-3 text-xs leading-[1.55] text-muted-strong";

export function QpaySheet({ hold, payment, text, onSettled, onLeave }: QpaySheetProps) {
  const { appointment } = hold;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isWaiting = payment === "waiting";
  const hasTrouble = usePaymentPolling(appointment.invoiceId, isWaiting, onSettled);

  // Again once settled, because the cancel button that may have had focus is gone.
  useEffect(() => headingRef.current?.focus(), [isWaiting]);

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
              className="text-link min-h-11 px-1 text-sm text-wine"
            >
              {text.cancel}
            </button>
          )}
        </div>
        {isWaiting && <QpayWaiting appointment={appointment} text={text} />}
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
        {isWaiting && appointment.mode === "MOCK" && <p className={demoNotice}>{text.demo}</p>}
      </div>
    </div>
  );
}
