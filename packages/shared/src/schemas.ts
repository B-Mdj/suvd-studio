import { z } from "zod";
import { MN_PHONE_REGEX, stripPhoneSeparators, toE164 } from "./phone";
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

export const paymentStatusSchema = z.enum(["PENDING", "PAID"]);
export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

export const checkPaymentResponseSchema = z.object({ status: paymentStatusSchema });
export type CheckPaymentResponse = z.infer<typeof checkPaymentResponseSchema>;
