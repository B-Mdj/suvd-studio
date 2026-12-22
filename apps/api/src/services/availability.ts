import {
  getDateIssue,
  getService,
  getStylistSlots,
  getStylistsForService,
  isPastTime,
  overlaps,
} from "@suvd/shared";
import type { AvailabilityQuery, AvailabilityResponse, ServiceId, StylistId } from "@suvd/shared";
import { ApiError } from "../lib/api-error";
import { findBooked } from "./appointments-repo";

export function assertBookableDate(date: string, now: Date): void {
  const issue = getDateIssue(date, now);
  if (issue) throw ApiError.field("date", issue);
}

/** The requested stylist, or everyone qualified for "any". */
export function resolveStylists(serviceId: ServiceId, choice: StylistId | "any"): StylistId[] {
  const qualified = getStylistsForService(serviceId).map(({ id }) => id);
  if (choice === "any") return qualified;
  if (!qualified.includes(choice)) throw ApiError.field("stylistId", "stylistUnavailable");
  return [choice];
}

export async function getAvailability(
  query: AvailabilityQuery,
  now: Date,
): Promise<AvailabilityResponse> {
  const { date, serviceId, stylistId } = query;
  assertBookableDate(date, now);
  const stylistIds = resolveStylists(serviceId, stylistId);
  const { durationMin } = getService(serviceId);
  const booked = await findBooked(stylistIds, date, now);

  const freeTimes = stylistIds.flatMap((id) => {
    const own = booked.filter((interval) => interval.stylistId === id);
    return getStylistSlots({ date, stylistId: id, durationMin })
      .filter(({ available }) => available)
      .map(({ time }) => time)
      .filter((time) => !isPastTime(date, time, now))
      .filter((startTime) => !own.some((b) => overlaps({ startTime, durationMin }, b)));
  });
  return { date, times: [...new Set(freeTimes)].sort() };
}
