import { env } from "cloudflare:workers";
import { appointmentStatusSchema, refundStatusSchema, serviceIds, stylistIds } from "@suvd/shared";
import type { AppointmentStatus } from "@suvd/shared";
import { z } from "zod";
import { getHoldCutoff, holdsSlot, startMinutes } from "./appointment-sql";

const recordSchema = z
  .object({
    reference: z.string(),
    service_id: z.enum(serviceIds),
    stylist_id: z.enum(stylistIds),
    date: z.string(),
    start_time: z.string(),
    price: z.number(),
    deposit: z.number(),
    invoice_id: z.string().nullable(),
    status: appointmentStatusSchema,
    refund_status: refundStatusSchema,
    payment_id: z.string().nullable(),
    paid_at: z.number().nullable(),
    created_at: z.number(),
  })
  .transform((row) => ({
    reference: row.reference,
    serviceId: row.service_id,
    stylistId: row.stylist_id,
    date: row.date,
    startTime: row.start_time,
    price: row.price,
    deposit: row.deposit,
    invoiceId: row.invoice_id,
    status: row.status,
    refundStatus: row.refund_status,
    paymentId: row.payment_id,
    paidAt: row.paid_at,
    createdAt: row.created_at,
  }));
export type AppointmentRecord = z.output<typeof recordSchema>;

const COLUMNS = `reference, service_id, stylist_id, date, start_time, price, deposit,
  invoice_id, status, refund_status, payment_id, paid_at, created_at`;

async function findOne(where: string, ...values: string[]): Promise<AppointmentRecord | null> {
  const row = await env.DB.prepare(`SELECT ${COLUMNS} FROM appointments WHERE ${where}`)
    .bind(...values)
    .first();
  return row ? recordSchema.parse(row) : null;
}

export function findByInvoiceId(invoiceId: string): Promise<AppointmentRecord | null> {
  return findOne("invoice_id = ?", invoiceId);
}

export function findByReference(reference: string): Promise<AppointmentRecord | null> {
  return findOne("reference = ?", reference);
}

export function findForCustomer(
  reference: string,
  phone: string,
): Promise<AppointmentRecord | null> {
  return findOne("reference = ? AND phone = ?", reference, phone);
}

// Nobody can take a slot while its hold is valid, so "nothing else holds it" covers
// both a valid hold and a lapsed one whose slot is still free.
const CAN_CONFIRM = `(appointments.status = 'PENDING' AND NOT EXISTS (
  SELECT 1 FROM appointments AS other
  WHERE other.id <> appointments.id
    AND other.stylist_id = appointments.stylist_id AND other.date = appointments.date
    AND ${holdsSlot("other", "?2")}
    AND ${startMinutes("other")} < ${startMinutes("appointments")} + appointments.duration_min
    AND ${startMinutes("other")} + other.duration_min > ${startMinutes("appointments")}
))`;

/**
 * Records a payment: PAID if the slot is still this customer's to take, otherwise
 * PAYMENT_AFTER_EXPIRY with a refund due. A cancelled booking stays cancelled, but is
 * owed its refund. Check and update are one statement, so a
 * booking made at the same moment cannot slip in between. Returns null if the payment
 * was already recorded.
 */
export async function confirmPayment(
  reference: string,
  paymentId: string | null,
  now: Date,
): Promise<AppointmentStatus | null> {
  const row = await env.DB.prepare(
    `UPDATE appointments SET
       status = CASE
         WHEN ${CAN_CONFIRM} THEN 'PAID'
         WHEN status = 'CANCELLED' THEN 'CANCELLED'
         ELSE 'PAYMENT_AFTER_EXPIRY'
       END,
       refund_status = CASE WHEN ${CAN_CONFIRM} THEN 'NONE' ELSE 'DUE' END,
       payment_id = ?3,
       paid_at = ?4
     WHERE reference = ?1 AND paid_at IS NULL AND status IN ('PENDING', 'CANCELLED')
     RETURNING status`,
  )
    .bind(reference, getHoldCutoff(now), paymentId, now.getTime())
    .first();
  return row ? z.object({ status: appointmentStatusSchema }).parse(row).status : null;
}

/**
 * Cancels an appointment that still holds its slot, which frees it. Returns null if it
 * no longer did, so only one caller ever gets to send the refund.
 */
export async function cancelIfActive(
  reference: string,
  refundIfPaid: boolean,
  now: Date,
): Promise<AppointmentRecord | null> {
  const row = await env.DB.prepare(
    `UPDATE appointments SET
       refund_status = CASE WHEN status = 'PAID' AND ?2 = 1 THEN 'DUE' ELSE 'NONE' END,
       status = 'CANCELLED'
     WHERE reference = ?1 AND ${holdsSlot("appointments", "?3")}
     RETURNING ${COLUMNS}`,
  )
    .bind(reference, refundIfPaid ? 1 : 0, getHoldCutoff(now))
    .first();
  return row ? recordSchema.parse(row) : null;
}

export async function markRefunded(reference: string): Promise<void> {
  await env.DB.prepare(
    "UPDATE appointments SET refund_status = 'DONE' WHERE reference = ? AND refund_status = 'DUE'",
  )
    .bind(reference)
    .run();
}
