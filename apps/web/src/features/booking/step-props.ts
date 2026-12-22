import type { Locale } from "@suvd/shared";
import type { Dispatch } from "react";
import type { BookingText, CommonText } from "@/content/types";
import type { BookingAction, BookingState } from "./booking-state";

export interface StepProps {
  state: BookingState;
  dispatch: Dispatch<BookingAction>;
  locale: Locale;
  text: BookingText;
  common: CommonText;
}
