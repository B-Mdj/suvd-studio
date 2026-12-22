import { formatMNT } from "@suvd/shared";
import { useEffect, useRef } from "react";
import type { BookingText } from "@/content/types";
import type { Hold } from "./booking-state";
import { QpayStatus } from "./qpay-status";
import { QpayWaiting } from "./qpay-waiting";
import { usePaymentPolling } from "./use-payment-polling";

interface QpaySheetProps {
  hold: Hold;
  paid: boolean;
  text: BookingText["qpay"];
  onPaid: () => void;
  onCancel: () => void;
  onView: () => void;
}

const sheet =
  "max-h-full overflow-y-auto overscroll-contain rounded-t-md bg-paper px-6 pt-[22px] pb-[26px] text-ink";
const heading = "text-[15px] font-semibold tracking-[0.01em] outline-none";
const viewButton =
  "mb-2 min-h-12 w-full rounded-[2px] bg-wine text-[15px] font-semibold text-paper";
const demoNotice =
  "mt-[18px] rounded-[2px] bg-blush px-3.5 py-3 text-xs leading-[1.55] text-muted-strong";

export function QpaySheet({ hold, paid, text, onPaid, onCancel, onView }: QpaySheetProps) {
  const { appointment } = hold;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasTrouble = usePaymentPolling(appointment.invoiceId, !paid, onPaid);

  // Again once paid, because the cancel button that may have had focus is gone.
  useEffect(() => headingRef.current?.focus(), [paid]);

  return (
    <div className="absolute inset-0 flex flex-col justify-end bg-[rgba(30,8,14,0.72)]">
      <div role="dialog" aria-modal aria-labelledby="qpay-heading" className={sheet}>
        <div className="flex min-h-11 items-center justify-between">
          <h2 id="qpay-heading" ref={headingRef} tabIndex={-1} className={heading}>
            QPay
          </h2>
          {!paid && (
            <button
              type="button"
              onClick={onCancel}
              className="text-link min-h-11 px-1 text-sm text-wine"
            >
              {text.cancel}
            </button>
          )}
        </div>
        {!paid && <QpayWaiting appointment={appointment} text={text} />}
        <QpayStatus
          paid={paid}
          hasTrouble={hasTrouble}
          amount={formatMNT(appointment.deposit)}
          text={text}
        />
        {paid && (
          <button type="button" onClick={onView} className={viewButton}>
            {text.view}
          </button>
        )}
        {!paid && appointment.mode === "MOCK" && <p className={demoNotice}>{text.demo}</p>}
      </div>
    </div>
  );
}
