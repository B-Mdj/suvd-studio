import { isOpenOn, openingHours } from "./hours";
import type { StylistId } from "./team";

export type SlotStep = 15 | 30;

export const DEFAULT_SLOT_STEP: SlotStep = 30;

const DEMO_BUSY_PERCENT = 25;

export interface Slot {
  /** HH:mm */
  time: string;
  available: boolean;
}

export interface Interval {
  startTime: string;
  durationMin: number;
}

export function toMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

export function toTime(minutes: number): string {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  return `${hours}:${String(minutes % 60).padStart(2, "0")}`;
}

/** Half-open intervals: back-to-back appointments do not overlap. */
export function overlaps(a: Interval, b: Interval): boolean {
  const aStart = toMinutes(a.startTime);
  const bStart = toMinutes(b.startTime);
  return aStart < bStart + b.durationMin && bStart < aStart + a.durationMin;
}

/** Start times on `date` that leave room to finish before closing. */
export function getStartTimes(
  date: string,
  durationMin: number,
  step: SlotStep = DEFAULT_SLOT_STEP,
): string[] {
  if (!isOpenOn(date)) return [];
  const lastStart = toMinutes(openingHours.close) - durationMin;
  const times: string[] = [];
  for (let start = toMinutes(openingHours.open); start <= lastStart; start += step) {
    times.push(toTime(start));
  }
  return times;
}

/** Deterministic fake bookings (FNV-1a), so the demo calendar looks lived-in. */
export function isDemoBusy(date: string, stylistId: StylistId, time: string): boolean {
  let hash = 0x811c9dc5;
  for (const char of `${date}|${stylistId}|${time}`) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  // FNV's low bits mix poorly on short, similar keys; fold the high bits in.
  hash ^= hash >>> 15;
  return (hash >>> 0) % 100 < DEMO_BUSY_PERCENT;
}

export interface StylistSlotsQuery {
  date: string;
  stylistId: StylistId;
  durationMin: number;
  step?: SlotStep;
}

export function getStylistSlots(query: StylistSlotsQuery): Slot[] {
  const { date, stylistId, durationMin, step } = query;
  return getStartTimes(date, durationMin, step).map((time) => ({
    time,
    available: !isDemoBusy(date, stylistId, time),
  }));
}
