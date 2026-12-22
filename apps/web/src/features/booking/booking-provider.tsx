"use client";

import type { Locale, ServiceId } from "@suvd/shared";
import { useCallback, useReducer, useState } from "react";
import type { ReactNode } from "react";
import type { BookingText, CommonText } from "@/content/types";
import { BookingContext } from "./booking-context";
import { BookingPanel } from "./booking-panel";
import { bookingReducer, initialState } from "./booking-state";

interface BookingProviderProps {
  locale: Locale;
  text: BookingText;
  common: CommonText;
  children: ReactNode;
}

export function BookingProvider({ locale, text, common, children }: BookingProviderProps) {
  const [state, dispatch] = useReducer(bookingReducer, initialState);
  const [isOpen, setIsOpen] = useState(false);

  const openBooking = useCallback((serviceId?: ServiceId) => {
    dispatch({ type: "opened", serviceId });
    setIsOpen(true);
  }, []);
  const closeBooking = useCallback(() => {
    dispatch({ type: "closed" });
    setIsOpen(false);
  }, []);

  return (
    <BookingContext value={openBooking}>
      {children}
      {isOpen && (
        <BookingPanel
          state={state}
          dispatch={dispatch}
          locale={locale}
          text={text}
          common={common}
          onClose={closeBooking}
        />
      )}
    </BookingContext>
  );
}
