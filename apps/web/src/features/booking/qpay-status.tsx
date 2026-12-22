import { Emphasis } from "@/components/emphasis";
import type { BookingText } from "@/content/types";
import { fill } from "@/lib/text";
import type { PaymentRejection } from "./booking-state";

interface QpayStatusProps {
  payment: "waiting" | "paid" | PaymentRejection;
  hasTrouble: boolean;
  /** Formatted deposit. */
  amount: string;
  reference: string;
  text: BookingText["qpay"];
}

const icons = { paid: "M3.5 9.5l3.5 3.5 7.5-8", rejected: "M9 3.5v7M9 13.6v.8" };

/** Always mounted while the sheet is open, so the result is announced. */
export function QpayStatus(props: QpayStatusProps) {
  const { payment, hasTrouble, amount, reference, text } = props;
  const result = payment === "waiting" ? null : text.results[payment];
  return (
    <div role="status">
      {result ? (
        <div className="pt-[26px]">
          <span
            aria-hidden
            className="flex size-11 items-center justify-center rounded-full border border-brass text-wine"
          >
            <svg
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              className="size-[18px]"
            >
              <path d={payment === "paid" ? icons.paid : icons.rejected} />
            </svg>
          </span>
          <p className="mt-[18px] mb-1 font-display text-[30px] font-light text-wine">
            <Emphasis text={result.heading} />
          </p>
          <p className="mb-[22px] text-sm leading-[1.6] text-muted-strong">
            {fill(result.body, { amount, reference })}
          </p>
        </div>
      ) : (
        <p className="mt-3.5 flex items-center justify-center gap-2.5 text-center text-sm font-medium">
          <span
            aria-hidden
            className="size-2 flex-none animate-pulse rounded-full bg-brass motion-reduce:animate-none"
          />
          {hasTrouble ? text.trouble : text.waiting}
        </p>
      )}
    </div>
  );
}
