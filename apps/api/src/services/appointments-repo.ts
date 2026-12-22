import { env } from "cloudflare:workers";
import { toMinutes } from "@suvd/shared";
import type { Interval, ServiceId, StylistId } from "@suvd/shared";
import { z } from "zod";
import { getHoldCutoff, holdsSlot, startMinutes } from "./appointment-sql";

export interface NewAppointment {
  reference: string;
  serviceId: ServiceId;
  stylistId: StylistId;
  date: string;
  startTime: string;
  durationMin: number;
  name: string;
  phone: string;
  note: string | null;
  price: number;
  deposit: number;
}

export interface BookedInterval extends Interval {
  stylistId: string;
}

const bookedRowSchema = z.object({
  stylist_id: z.string(),
  start_time: z.string(),
  duration_min: z.number(),
});

/** Appointments that still hold their slot: PAID, or PENDING within the hold window. */
export async function findBooked(
  stylistIds: readonly StylistId[],
  date: string,
  now: Date,
): Promise<BookedInterval[]> {
  const placeholders = stylistIds.map(() => "?").join(", ");
  const { results } = await env.DB.prepare(
    `SELECT stylist_id, start_time, duration_min FROM appointments
     WHERE stylist_id IN (${placeholders}) AND date = ?
       AND ${holdsSlot("appointments", "?")}`,
  )
    .bind(...stylistIds, date, getHoldCutoff(now))
    .all();

  return z
    .array(bookedRowSchema)
    .parse(results)
    .map((row) => ({
      stylistId: row.stylist_id,
      startTime: row.start_time,
      durationMin: row.duration_min,
    }));
}

/**
 * Inserts as PENDING unless the stylist is already booked; returns whether it did.
 * Check and insert are one statement so concurrent requests cannot both win.
 */
export async function insertIfFree(appointment: NewAppointment, now: Date): Promise<boolean> {
  const start = toMinutes(appointment.startTime);
  const { meta } = await env.DB.prepare(
    `INSERT INTO appointments
       (reference, service_id, stylist_id, date, start_time, duration_min,
        name, phone, note, price, deposit, status, created_at)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 'PENDING', ?12
     WHERE NOT EXISTS (
       SELECT 1 FROM appointments
       WHERE stylist_id = ?3 AND date = ?4
         AND ${holdsSlot("appointments", "?13")}
         AND ${startMinutes("appointments")} < ?15
         AND ${startMinutes("appointments")} + duration_min > ?14
     )`,
  )
    .bind(
      appointment.reference,
      appointment.serviceId,
      appointment.stylistId,
      appointment.date,
      appointment.startTime,
      appointment.durationMin,
      appointment.name,
      appointment.phone,
      appointment.note,
      appointment.price,
      appointment.deposit,
      now.getTime(),
      getHoldCutoff(now),
      start,
      start + appointment.durationMin,
    )
    .run();
  return meta.changes > 0;
}

export async function setInvoiceId(reference: string, invoiceId: string): Promise<void> {
  await env.DB.prepare("UPDATE appointments SET invoice_id = ? WHERE reference = ?")
    .bind(invoiceId, reference)
    .run();
}

export async function deleteAppointment(reference: string): Promise<void> {
  await env.DB.prepare("DELETE FROM appointments WHERE reference = ?").bind(reference).run();
}
