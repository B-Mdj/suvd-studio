import { team } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import type { BookingText } from "@/content/types";
import type { StylistChoice } from "./booking-state";

export function getStylistName(
  choice: StylistChoice | null,
  locale: Locale,
  text: BookingText,
): string {
  if (choice === "any") return text.stylist.any;
  return team.find(({ id }) => id === choice)?.name[locale] ?? "—";
}
