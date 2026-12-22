import { z } from "zod";

// Codes, not sentences: apps/web owns the mn/en wording in its dictionary.
export const apiErrorCodeSchema = z.enum([
  "VALIDATION",
  "INVALID_JSON",
  "PAYLOAD_TOO_LARGE",
  "BAD_REQUEST",
  "NOT_FOUND",
  "INVOICE_NOT_FOUND",
  "APPOINTMENT_NOT_FOUND",
  "SLOT_TAKEN",
  "CANNOT_CANCEL",
  "UNAUTHORIZED",
  "RATE_LIMITED",
  "PAYMENT_PROVIDER",
  "INTERNAL",
]);
export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;

export const fieldIssueSchema = z.enum([
  "invalid",
  "closedDay",
  "pastDate",
  "pastTime",
  "stylistUnavailable",
]);
export type FieldIssue = z.infer<typeof fieldIssueSchema>;

export const apiErrorBodySchema = z.object({
  error: apiErrorCodeSchema,
  fields: z.record(z.string(), fieldIssueSchema).optional(),
});
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>;
