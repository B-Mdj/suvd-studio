import type { ManagedAppointment } from "@suvd/shared";
import { expect, it } from "vitest";
import { getMessage } from "./get-message";

const confirmed: ManagedAppointment = {
  reference: "SV-7K2MQX",
  serviceId: "womens-cut",
  stylistId: "nomin",
  date: "2026-12-24",
  time: "14:00",
  deposit: 9_000,
  balance: 36_000,
  depositPaid: true,
  status: "PAID",
  refundStatus: "NONE",
  cancellation: "REFUND",
};
const off = { cancellation: null } as const;

it.each<[string, Partial<ManagedAppointment>]>([
  ["refundable", {}],
  ["kept", { cancellation: "KEEP" }],
  ["started", off],
  ["unpaid", { status: "PENDING", depositPaid: false, cancellation: "UNPAID" }],
  ["expired", { ...off, status: "EXPIRED", depositPaid: false }],
  ["refunded", { ...off, status: "CANCELLED", refundStatus: "DONE" }],
  ["refundDue", { ...off, status: "CANCELLED", refundStatus: "DUE" }],
  ["refundDue", { ...off, status: "PAYMENT_AFTER_EXPIRY", refundStatus: "DUE" }],
  ["cancelledKept", { ...off, status: "CANCELLED" }],
  ["cancelledUnpaid", { ...off, status: "CANCELLED", depositPaid: false }],
])("says %s", (message, changes) => {
  expect(getMessage({ ...confirmed, ...changes })).toBe(message);
});
