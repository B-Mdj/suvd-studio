import { getStartTimes, isPastTime } from "@suvd/shared";
import type { Slot } from "@suvd/shared";

interface SlotsQuery {
  date: string;
  durationMin: number;
  /** Free times from the API. */
  freeTimes: readonly string[];
  /** A slot already held for this customer, which the API reports as taken. */
  ownTime: string | null;
  now: Date;
}

/** Every start time still ahead on `date`, marked free or taken. */
export function getSlots({ date, durationMin, freeTimes, ownTime, now }: SlotsQuery): Slot[] {
  return getStartTimes(date, durationMin)
    .filter((time) => !isPastTime(date, time, now))
    .map((time) => ({ time, available: time === ownTime || freeTimes.includes(time) }));
}
