import type { CheckPaymentResponse } from "@suvd/shared";
import { config } from "../config";
import { ApiError } from "../lib/api-error";
import { isValidToken } from "../lib/callback-url";
import * as repo from "./appointment-status-repo";
import type { AppointmentRecord } from "./appointment-status-repo";
import { qpay } from "./payment-provider";

export async function checkPayment(invoiceId: string): Promise<CheckPaymentResponse> {
  const appointment = await repo.findByInvoiceId(invoiceId);
  if (!appointment) throw new ApiError(404, "INVOICE_NOT_FOUND");
  return settle(appointment);
}

/** The callback only says "look again": QPay itself confirms whether the invoice is paid. */
export async function handlePaymentCallback(reference: string, token: string): Promise<void> {
  const { callbackSecret } = config;
  if (!callbackSecret || !isValidToken(reference, token, callbackSecret)) {
    throw new ApiError(401, "UNAUTHORIZED");
  }
  const appointment = await repo.findByReference(reference);
  if (!appointment) throw new ApiError(404, "APPOINTMENT_NOT_FOUND");
  await settle(appointment);
}

/** Records the payment if it has arrived. Safe to repeat, and to run twice at once. */
async function settle(appointment: AppointmentRecord): Promise<CheckPaymentResponse> {
  const { reference, invoiceId, deposit, status, paidAt } = appointment;
  if (paidAt !== null || !invoiceId) return { status };

  const payment = await qpay.checkInvoice(invoiceId, deposit);
  if (!payment.paid) return { status };

  const recorded = await repo.confirmPayment(reference, payment.paymentId, new Date());
  // A real site would send the SMS confirmation here and schedule an SMS
  // reminder for the day before (e.g. a Cron Trigger over tomorrow's PAID rows).
  if (recorded) return { status: recorded };
  // The callback and the browser's check overlapped, and the other one recorded it.
  const latest = await repo.findByReference(reference);
  return { status: latest?.status ?? status };
}
