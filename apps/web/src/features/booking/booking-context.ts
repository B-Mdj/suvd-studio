import type { ServiceId } from "@suvd/shared";
import { createContext, useContext } from "react";

type OpenBooking = (serviceId?: ServiceId) => void;

export const BookingContext = createContext<OpenBooking | null>(null);

export function useOpenBooking(): OpenBooking {
  const openBooking = useContext(BookingContext);
  if (!openBooking) throw new Error("useOpenBooking must be used inside BookingProvider");
  return openBooking;
}
