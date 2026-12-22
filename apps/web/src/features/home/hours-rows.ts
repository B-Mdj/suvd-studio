import { openingHours } from "@suvd/shared";

export interface HoursRow {
  days: string;
  /** null when closed */
  hours: string | null;
}

const WEEK_FROM_MONDAY = [1, 2, 3, 4, 5, 6, 0];

/** "10–19", for display type. Always shown beside the full rows. */
export const shortHours = [openingHours.open, openingHours.close]
  .map((time) => time.replace(/:00$/, ""))
  .join("–");

function isClosed(day: number): boolean {
  return openingHours.closedWeekdays.some((closed) => closed === day);
}

/** Open days in unbroken runs, then closed days. `weekdays` starts on Sunday, as Date#getUTCDay. */
export function getHoursRows(weekdays: readonly string[]): HoursRow[] {
  const nameOf = (day: number | undefined) => (day === undefined ? "" : (weekdays[day] ?? ""));
  const runs: number[][] = [];
  WEEK_FROM_MONDAY.forEach((day, index) => {
    if (isClosed(day)) return;
    const previous = WEEK_FROM_MONDAY[index - 1];
    const run = runs.at(-1);
    if (run && previous !== undefined && !isClosed(previous)) run.push(day);
    else runs.push([day]);
  });

  const open = runs.map((days) => ({
    days: [...new Set([nameOf(days[0]), nameOf(days.at(-1))])].join(" – "),
    hours: `${openingHours.open} – ${openingHours.close}`,
  }));
  const closed = openingHours.closedWeekdays.map((day) => ({ days: nameOf(day), hours: null }));
  return [...open, ...closed];
}
