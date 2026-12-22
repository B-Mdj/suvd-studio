import { z } from "zod";
import { MN_PHONE_REGEX, stripPhoneSeparators, toE164 } from "./phone";
import { REFERENCE_REGEX } from "./reference";
import { serviceIds } from "./services";
import { stylistIds } from "./team";

const timeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const stylistChoiceSchema = z.enum([...stylistIds, "any"]);

export const phoneSchema = z
  .string()
  .transform(stripPhoneSeparators)
  .pipe(z.string().regex(MN_PHONE_REGEX).transform(toE164));

export const availabilityQuerySchema = z.object({
  serviceId: z.enum(serviceIds),
  stylistId: stylistChoiceSchema,
  date: z.iso.date(),
});
export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;

export const createAppointmentSchema = availabilityQuerySchema.extend({
  time: timeSchema,
  name: z.string().trim().min(2).max(80),
  phone: phoneSchema,
  note: z.string().trim().max(500).optional(),
});
export type CreateAppointment = z.infer<typeof createAppointmentSchema>;

export const checkPaymentSchema = z.object({
  invoiceId: z.string().min(1).max(100),
});
export type CheckPayment = z.infer<typeof checkPaymentSchema>;

export const availabilityResponseSchema = z.object({
  date: z.iso.date(),
  times: z.array(timeSchema),
});
export type AvailabilityResponse = z.infer<typeof availabilityResponseSchema>;

export const paymentModeSchema = z.enum(["MOCK", "LIVE"]);
export type PaymentMode = z.infer<typeof paymentModeSchema>;

export const createAppointmentResponseSchema = z.object({
  reference: z.string(),
  invoiceId: z.string(),
  qrText: z.string(),
  deposit: z.number().int(),
  balance: z.number().int(),
  stylistId: z.enum(stylistIds),
  mode: paymentModeSchema,
});
export type CreateAppointmentResponse = z.infer<typeof createAppointmentResponseSchema>;

/** PAYMENT_AFTER_EXPIRY: paid once the slot was gone, so the deposit must go back. */
export const appointmentStatusSchema = z.enum([
  "PENDING",
  "PAID",
  "PAYMENT_AFTER_EXPIRY",
  "CANCELLED",
]);
export type AppointmentStatus = z.infer<typeof appointmentStatusSchema>;

export const checkPaymentResponseSchema = z.object({ status: appointmentStatusSchema });
export type CheckPaymentResponse = z.infer<typeof checkPaymentResponseSchema>;

/** The query string we put in the callback URL. QPay does not document its request body. */
export const paymentCallbackQuerySchema = z.object({
  reference: z.string().regex(REFERENCE_REGEX),
  token: z.string().min(1).max(200),
});

const referenceSchema = z
  .string()
  .transform((reference) => reference.trim().toUpperCase())
  .pipe(z.string().regex(REFERENCE_REGEX));

export const lookupAppointmentSchema = z.object({
  reference: referenceSchema,
  phone: phoneSchema,
});
export type LookupAppointment = z.infer<typeof lookupAppointmentSchema>;

export const cancelAppointmentParamsSchema = lookupAppointmentSchema.pick({ reference: true });
export const cancelAppointmentSchema = lookupAppointmentSchema.pick({ phone: true });

/** DUE: owed but not sent back yet. */
export const refundStatusSchema = z.enum(["NONE", "DUE", "DONE"]);
export type RefundStatus = z.infer<typeof refundStatusSchema>;

export const managedAppointmentSchema = z.object({
  reference: z.string(),
  serviceId: z.enum(serviceIds),
  stylistId: z.enum(stylistIds),
  date: z.iso.date(),
  time: timeSchema,
  deposit: z.number().int(),
  balance: z.number().int(),
  depositPaid: z.boolean(),
  /** EXPIRED: never paid, and the hold has lapsed. */
  status: z.enum([...appointmentStatusSchema.options, "EXPIRED"]),
  refundStatus: refundStatusSchema,
  /** What cancelling now would do to the deposit, or null if it cannot be cancelled. */
  cancellation: z.enum(["REFUND", "KEEP", "UNPAID"]).nullable(),
});
export type ManagedAppointment = z.infer<typeof managedAppointmentSchema>;
