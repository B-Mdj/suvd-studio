"use client";

import type { Locale } from "@suvd/shared";
import { useRef } from "react";
import { flushSync } from "react-dom";
import type { BookingText, CommonText, ManageText } from "@/content/types";
import { BookingDetails } from "./booking-details";
import { LookupForm } from "./lookup-form";
import { useManageBooking } from "./use-manage-booking";

interface ManageBookingProps {
  locale: Locale;
  text: ManageText;
  booking: BookingText;
  common: CommonText;
}

export function ManageBooking({ locale, text, booking, common }: ManageBookingProps) {
  const { found, isBusy, failure, lookup, cancel, reset } = useManageBooking();
  const cardRef = useRef<HTMLDivElement>(null);

  const startOver = (): void => {
    // Flushed first, so the form exists by the time it is focused.
    flushSync(reset);
    cardRef.current?.querySelector("input")?.focus();
  };

  return (
    <div ref={cardRef} className="rounded-[2px] bg-wine px-6 py-7 text-paper desk:px-9 desk:py-9">
      <div role="alert" className="text-sm leading-[1.5] text-alert not-empty:mb-5">
        {failure && text.failures[failure]}
      </div>
      {found ? (
        <BookingDetails
          appointment={found.appointment}
          isBusy={isBusy}
          onCancel={() => void cancel()}
          onReset={startOver}
          locale={locale}
          text={text}
          booking={booking}
          common={common}
        />
      ) : (
        <LookupForm isBusy={isBusy} onSubmit={(customer) => void lookup(customer)} text={text} />
      )}
    </div>
  );
}
