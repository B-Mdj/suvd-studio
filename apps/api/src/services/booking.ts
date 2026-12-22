import {
  getService,
  getStartTimes,
  isDemoBusy,
  isPastTime,
  makeRef,
  splitPrice,
} from "@suvd/shared";
import type {
  CheckPaymentResponse,
  CreateAppointment,
  CreateAppointmentResponse,
  Service,
  StylistId,
} from "@suvd/shared";
import { config } from "../config";
import { ApiError } from "../lib/api-error";
import { createQPay } from "../lib/qpay";
import type { Invoice } from "../lib/qpay";
import * as repo from "./appointments-repo";
import { assertBookableDate, resolveStylists } from "./availability";

const qpay = createQPay(config.qpay);

export async function bookAppointment(
  input: CreateAppointment,
  now: Date,
): Promise<CreateAppointmentResponse> {
  const service = getService(input.serviceId);
  assertBookableTime(input, service, now);
  const candidates = resolveStylists(input.serviceId, input.stylistId);

  const reference = makeRef();
  const { deposit, balance } = splitPrice(service.price);
  const stylistId = await reserve(candidates, input, service, reference, deposit, now);
  const invoice = await createInvoiceOrRelease(reference, service, deposit);

  return { reference, ...invoice, deposit, balance, stylistId, mode: qpay.mode };
}

function assertBookableTime(input: CreateAppointment, service: Service, now: Date): void {
  assertBookableDate(input.date, now);
  if (!getStartTimes(input.date, service.durationMin).includes(input.time)) {
    throw ApiError.field("time", "invalid");
  }
  if (isPastTime(input.date, input.time, now)) throw ApiError.field("time", "pastTime");
}

/** Books the first candidate who is free, which also resolves "any". */
async function reserve(
  candidates: readonly StylistId[],
  input: CreateAppointment,
  service: Service,
  reference: string,
  deposit: number,
  now: Date,
): Promise<StylistId> {
  for (const stylistId of candidates) {
    if (isDemoBusy(input.date, stylistId, input.time)) continue;
    const reserved = await repo.insertIfFree(
      {
        reference,
        serviceId: service.id,
        stylistId,
        date: input.date,
        startTime: input.time,
        durationMin: service.durationMin,
        name: input.name,
        phone: input.phone,
        note: input.note || null,
        price: service.price,
        deposit,
      },
      now,
    );
    if (reserved) return stylistId;
  }
  throw new ApiError(409, "SLOT_TAKEN");
}

/** Frees the slot if the invoice fails, since nobody could ever pay for it. */
async function createInvoiceOrRelease(
  reference: string,
  service: Service,
  amount: number,
): Promise<Invoice> {
  try {
    const description = `Suvd Studio ${reference}: ${service.name.en}`;
    const invoice = await qpay.createInvoice({ reference, amount, description });
    await repo.setInvoiceId(reference, invoice.invoiceId);
    return invoice;
  } catch (error) {
    await repo.deleteAppointment(reference);
    throw error;
  }
}

export async function checkPayment(invoiceId: string): Promise<CheckPaymentResponse> {
  const appointment = await repo.findByInvoiceId(invoiceId);
  if (!appointment) throw new ApiError(404, "INVOICE_NOT_FOUND");
  if (appointment.status === "PAID") return { status: "PAID" };

  const status = await qpay.checkInvoice(invoiceId, appointment.deposit);
  if (status === "PAID") {
    // Kept even if the 15-minute hold has lapsed: the customer's money is in.
    await repo.markPaid(appointment.reference);
    // A real site would send the SMS confirmation here and schedule an SMS
    // reminder for the day before (e.g. a Cron Trigger over tomorrow's PAID rows).
  }
  return { status };
}
