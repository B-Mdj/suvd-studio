import { openingHours } from "@suvd/shared";

export interface HoursRow {
  days: string;
  /** null when closed */
  hours: string | null;
}

const WORK_WEEK = [1, 2, 3, 4, 5];
const WEEKEND = [6, 0];

/** `weekdays` starts on Sunday, as Date#getUTCDay. */
export function getHoursRows(weekdays: readonly string[]): HoursRow[] {
  const isClosed = (day: number) => openingHours.closedWeekdays.some((closed) => closed === day);
  const nameOf = (day: number | undefined) => (day === undefined ? "" : (weekdays[day] ?? ""));
  const hours = `${openingHours.open} – ${openingHours.close}`;

  const open = [WORK_WEEK, WEEKEND]
    .map((days) => days.filter((day) => !isClosed(day)))
    .filter((days) => days.length > 0)
    .map((days) => ({
      days: [...new Set([nameOf(days[0]), nameOf(days.at(-1))])].join(" – "),
      hours,
    }));
  const closed = openingHours.closedWeekdays.map((day) => ({ days: nameOf(day), hours: null }));
  return [...open, ...closed];
}
