import { getSalonClock } from "./hours";

export const REFUND_NOTICE_HOURS = 24;

/** What cancelling does to a paid deposit, or STARTED once it is too late to cancel. */
export type CancellationOutcome = "REFUND" | "KEEP" | "STARTED";

/** Both are Ulaanbaatar wall-clock, so reading them as UTC gives the right difference. */
function toEpochMinutes(date: string, time: string): number {
  return Date.parse(`${date}T${time}:00Z`) / 60_000;
}

/** The deposit is refunded only with more than 24 hours' notice; exactly 24 is too late. */
export function getCancellationOutcome(
  date: string,
  time: string,
  now: Date,
): CancellationOutcome {
  const clock = getSalonClock(now);
  const notice = toEpochMinutes(date, time) - toEpochMinutes(clock.date, clock.time);
  if (notice <= 0) return "STARTED";
  return notice > REFUND_NOTICE_HOURS * 60 ? "REFUND" : "KEEP";
}
