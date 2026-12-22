import {
  apiErrorBodySchema,
  availabilityResponseSchema,
  checkPaymentResponseSchema,
  createAppointmentResponseSchema,
  managedAppointmentSchema,
} from "@suvd/shared";
import type {
  ApiErrorCode,
  AvailabilityQuery,
  AvailabilityResponse,
  CheckPayment,
  CheckPaymentResponse,
  CreateAppointment,
  CreateAppointmentResponse,
  FieldIssue,
  LookupAppointment,
  ManagedAppointment,
} from "@suvd/shared";
import type { z } from "zod";
import { API_URL } from "./env";

export type ApiFailure =
  | { kind: "slotTaken" }
  | { kind: "rateLimited" }
  | { kind: "validation"; fields: Record<string, FieldIssue> }
  | { kind: "http"; status: number; code: ApiErrorCode }
  /** The response did not match the shared contract. */
  | { kind: "unexpectedResponse"; status: number }
  | { kind: "network" }
  | { kind: "aborted" };

export type ApiResult<T> = { ok: true; data: T } | { ok: false; failure: ApiFailure };

function toFailure(status: number, body: unknown): ApiFailure {
  const parsed = apiErrorBodySchema.safeParse(body);
  if (!parsed.success) return { kind: "unexpectedResponse", status };
  const { error, fields } = parsed.data;
  switch (error) {
    case "SLOT_TAKEN":
      return { kind: "slotTaken" };
    case "RATE_LIMITED":
      return { kind: "rateLimited" };
    case "VALIDATION":
      return { kind: "validation", fields: fields ?? {} };
    default:
      return { kind: "http", status, code: error };
  }
}

async function request<T extends z.ZodType>(
  path: string,
  schema: T,
  init: RequestInit,
): Promise<ApiResult<z.output<T>>> {
  let status: number;
  let text: string;
  try {
    const response = await fetch(`${API_URL}${path}`, init);
    status = response.status;
    text = await response.text();
  } catch {
    return { ok: false, failure: { kind: init.signal?.aborted ? "aborted" : "network" } };
  }

  const body = parseJson(text);
  if (status < 200 || status > 299) return { ok: false, failure: toFailure(status, body) };
  const parsed = schema.safeParse(body);
  return parsed.success
    ? { ok: true, data: parsed.data }
    : { ok: false, failure: { kind: "unexpectedResponse", status } };
}

/** Undefined for non-JSON (e.g. a Cloudflare error page), which no schema accepts. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function postJson(body: unknown, signal?: AbortSignal): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  };
}

export function getAvailability(
  query: AvailabilityQuery,
  signal?: AbortSignal,
): Promise<ApiResult<AvailabilityResponse>> {
  const params = new URLSearchParams({ ...query });
  return request(`/availability?${params}`, availabilityResponseSchema, { signal });
}

export function createAppointment(
  input: CreateAppointment,
  signal?: AbortSignal,
): Promise<ApiResult<CreateAppointmentResponse>> {
  return request("/appointments", createAppointmentResponseSchema, postJson(input, signal));
}

export function checkPayment(
  input: CheckPayment,
  signal?: AbortSignal,
): Promise<ApiResult<CheckPaymentResponse>> {
  return request("/payments/check", checkPaymentResponseSchema, postJson(input, signal));
}

export function lookupAppointment(
  customer: LookupAppointment,
): Promise<ApiResult<ManagedAppointment>> {
  return request("/appointments/lookup", managedAppointmentSchema, postJson(customer));
}

export function cancelAppointment({
  reference,
  phone,
}: LookupAppointment): Promise<ApiResult<ManagedAppointment>> {
  const path = `/appointments/${encodeURIComponent(reference)}/cancel`;
  return request(path, managedAppointmentSchema, postJson({ phone }));
}
