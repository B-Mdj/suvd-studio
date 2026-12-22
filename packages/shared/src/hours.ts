const MONDAY = 1;

export const openingHours = {
  open: "10:00",
  close: "19:00",
  /** As returned by Date#getUTCDay. */
  closedWeekdays: [MONDAY],
  timeZone: "Asia/Ulaanbaatar",
} as const;

// Mongolia has no DST, so a fixed offset avoids depending on Intl time zone data.
const UB_OFFSET_MS = 8 * 60 * 60 * 1000;

export interface SalonClock {
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
}

/** Wall-clock date and time in Ulaanbaatar. */
export function getSalonClock(now: Date): SalonClock {
  const iso = new Date(now.getTime() + UB_OFFSET_MS).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

export function isOpenOn(date: string): boolean {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return !openingHours.closedWeekdays.some((closed) => closed === weekday);
}

export type DateIssue = "closedDay" | "pastDate";

/** Why `date` cannot be booked, or null if it can. */
export function getDateIssue(date: string, now: Date): DateIssue | null {
  // ISO dates sort lexicographically.
  if (date < getSalonClock(now).date) return "pastDate";
  return isOpenOn(date) ? null : "closedDay";
}

export function isPastTime(date: string, time: string, now: Date): boolean {
  const clock = getSalonClock(now);
  return date < clock.date || (date === clock.date && time <= clock.time);
}
