import { getCancellationOutcome } from "@suvd/shared";
import type { LookupAppointment, ManagedAppointment } from "@suvd/shared";
import { ApiError } from "../lib/api-error";
import { getHoldCutoff } from "./appointment-sql";
import * as repo from "./appointment-status-repo";
import type { AppointmentRecord } from "./appointment-status-repo";
import { qpay } from "./payment-provider";

export async function lookupAppointment(
  customer: LookupAppointment,
  now: Date,
): Promise<ManagedAppointment> {
  return toManaged(await findOrThrow(customer), now);
}

/** Frees the slot, and refunds the deposit if there is enough notice. Safe to repeat. */
export async function cancelAppointment(
  customer: LookupAppointment,
  now: Date,
): Promise<ManagedAppointment> {
  const appointment = await findOrThrow(customer);
  if (appointment.status === "CANCELLED") return toManaged(appointment, now);

  const outcome = getCancellationOutcome(appointment.date, appointment.startTime, now);
  if (outcome === "STARTED") throw new ApiError(409, "CANNOT_CANCEL");

  const cancelled = await repo.cancelIfActive(appointment.reference, outcome === "REFUND", now);
  if (cancelled) return toManaged(await sendRefund(cancelled), now);

  // Not active any more: a repeated request may have cancelled it a moment ago.
  const latest = await findOrThrow(customer);
  if (latest.status !== "CANCELLED") throw new ApiError(409, "CANNOT_CANCEL");
  return toManaged(latest, now);
}

async function findOrThrow({ reference, phone }: LookupAppointment): Promise<AppointmentRecord> {
  const appointment = await repo.findForCustomer(reference, phone);
  // The same answer for a wrong phone number, so references cannot be probed.
  if (!appointment) throw new ApiError(404, "APPOINTMENT_NOT_FOUND");
  return appointment;
}

/** A refund that fails stays DUE for staff: QPay only refunds card payments. */
async function sendRefund(appointment: AppointmentRecord): Promise<AppointmentRecord> {
  const { reference, refundStatus, paymentId } = appointment;
  if (refundStatus !== "DUE" || !paymentId) return appointment;
  try {
    await qpay.refund(paymentId);
  } catch (error) {
    console.error("Refund failed", reference, error);
    return appointment;
  }
  try {
    await repo.markRefunded(reference);
  } catch (error) {
    // Says so plainly, or staff would see DUE and refund a second time.
    console.error("Refund was sent but is still recorded as DUE", reference, error);
  }
  return { ...appointment, refundStatus: "DONE" };
}

function toManaged(appointment: AppointmentRecord, now: Date): ManagedAppointment {
  const { reference, serviceId, stylistId, date, startTime, price, deposit } = appointment;
  const isExpired =
    appointment.status === "PENDING" && appointment.createdAt <= getHoldCutoff(now);
  const status = isExpired ? "EXPIRED" : appointment.status;
  return {
    reference,
    serviceId,
    stylistId,
    date,
    time: startTime,
    deposit,
    balance: price - deposit,
    depositPaid: appointment.status === "PAID" || appointment.paidAt !== null,
    status,
    refundStatus: appointment.refundStatus,
    cancellation: getCancellation(status, date, startTime, now),
  };
}

function getCancellation(
  status: ManagedAppointment["status"],
  date: string,
  time: string,
  now: Date,
): ManagedAppointment["cancellation"] {
  if (status !== "PAID" && status !== "PENDING") return null;
  const outcome = getCancellationOutcome(date, time, now);
  if (outcome === "STARTED") return null;
  return status === "PENDING" ? "UNPAID" : outcome;
}
