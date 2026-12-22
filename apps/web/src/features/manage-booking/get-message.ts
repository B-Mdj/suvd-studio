import type { ManagedAppointment } from "@suvd/shared";
import type { ManageText } from "@/content/types";

/** What the customer needs to know about their deposit right now. */
export function getMessage(appointment: ManagedAppointment): keyof ManageText["messages"] {
  const { status, refundStatus, depositPaid, cancellation } = appointment;
  if (refundStatus === "DONE") return "refunded";
  if (refundStatus === "DUE") return "refundDue";
  if (status === "CANCELLED") return depositPaid ? "cancelledKept" : "cancelledUnpaid";
  if (status === "EXPIRED") return "expired";
  switch (cancellation) {
    case "REFUND":
      return "refundable";
    case "KEEP":
      return "kept";
    case "UNPAID":
      return "unpaid";
    case null:
      return "started";
  }
}
