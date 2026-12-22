import type { Locale, ServiceId } from "@suvd/shared";
import { useReducer, useState } from "react";
import type { BookingText, CommonText } from "@/content/types";
import { BookingPanel } from "./booking-panel";
import { bookingReducer, initialState } from "./booking-state";

/** One press of a booking button. A new object each time, so that repeats count. */
export interface OpenRequest {
  serviceId?: ServiceId;
}

export interface BookingSessionProps {
  /** Null while the panel is closed. */
  request: OpenRequest | null;
  onClose: () => void;
  locale: Locale;
  text: BookingText;
  common: CommonText;
}

/** Stays mounted while the panel is closed, to keep the draft and any held slot. */
export function BookingSession({ request, onClose, ...content }: BookingSessionProps) {
  const [state, dispatch] = useReducer(bookingReducer, initialState);
  const [handled, setHandled] = useState<OpenRequest | null>(null);

  // During render rather than in an effect, so the previous step never shows first.
  if (request !== handled) {
    setHandled(request);
    if (request) dispatch({ type: "opened", serviceId: request.serviceId });
  }

  const close = (): void => {
    dispatch({ type: "closed" });
    onClose();
  };

  return request && <BookingPanel state={state} dispatch={dispatch} onClose={close} {...content} />;
}
