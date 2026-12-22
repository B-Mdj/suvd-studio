import type { ServiceId } from "@suvd/shared";
import { createContext, useContext } from "react";

export interface BookingControls {
  open: (serviceId?: ServiceId) => void;
  /** Starts downloading the panel. Call it as soon as opening looks likely. */
  preload: () => void;
}

export const BookingContext = createContext<BookingControls | null>(null);

export function useBookingControls(): BookingControls {
  const controls = useContext(BookingContext);
  if (!controls) throw new Error("useBookingControls must be used inside BookingProvider");
  return controls;
}
