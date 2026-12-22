import type { BookingText, CommonText } from "@/content/types";
import { fill } from "./text";

function parse(date: string): Date {
  return new Date(`${date}T00:00:00Z`);
}

/** `count` consecutive YYYY-MM-DD dates starting at `start`. */
export function getDateRange(start: string, count: number): string[] {
  return Array.from({ length: count }, (_, offset) => {
    const day = parse(start);
    day.setUTCDate(day.getUTCDate() + offset);
    return day.toISOString().slice(0, 10);
  });
}

export function getWeekday(date: string): number {
  return parse(date).getUTCDay();
}

export function getDayOfMonth(date: string): number {
  return parse(date).getUTCDate();
}

export function getMonthName(date: string, text: BookingText["time"]): string {
  return text.months[parse(date).getUTCMonth()] ?? "";
}

export function formatLongDate(
  date: string,
  text: BookingText["time"],
  common: CommonText,
): string {
  return fill(text.longDate, {
    month: getMonthName(date, text),
    day: getDayOfMonth(date),
    weekday: common.weekdays[getWeekday(date)] ?? "",
  });
}
