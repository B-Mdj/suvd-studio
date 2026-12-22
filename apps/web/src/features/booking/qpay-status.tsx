import { Emphasis } from "@/components/emphasis";
import type { BookingText } from "@/content/types";
import { fill } from "@/lib/text";

interface QpayStatusProps {
  paid: boolean;
  hasTrouble: boolean;
  /** Formatted deposit. */
  amount: string;
  text: BookingText["qpay"];
}

/** Always mounted while the sheet is open, so the change to paid is announced. */
export function QpayStatus({ paid, hasTrouble, amount, text }: QpayStatusProps) {
  return (
    <div role="status">
      {paid ? (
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
              <path d="M3.5 9.5l3.5 3.5 7.5-8" />
            </svg>
          </span>
          <p className="mt-[18px] mb-1 font-display text-[30px] font-light text-wine">
            <Emphasis text={text.paid} />
          </p>
          <p className="mb-[22px] text-sm leading-[1.6] text-muted-strong">
            {fill(text.received, { amount })}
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
