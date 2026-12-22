import { DEPOSIT_PERCENT, REFUND_NOTICE_HOURS, formatMNT, getService } from "@suvd/shared";
import type { Locale, ManagedAppointment } from "@suvd/shared";
import type { BookingText, CommonText, ManageText } from "@/content/types";
import { quietButton } from "@/features/booking/panel-styles";
import { StepHeading } from "@/features/booking/step-heading";
import { getStylistName } from "@/features/booking/stylist-name";
import { SummaryRows } from "@/features/booking/summary-rows";
import { formatLongDate } from "@/lib/dates";
import { fill, formatAmount } from "@/lib/text";
import { CancelSection } from "./cancel-section";
import { getMessage } from "./get-message";

interface BookingDetailsProps {
  appointment: ManagedAppointment;
  isBusy: boolean;
  onCancel: () => void;
  onReset: () => void;
  locale: Locale;
  text: ManageText;
  booking: BookingText;
  common: CommonText;
}

export function BookingDetails(props: BookingDetailsProps) {
  const { appointment, isBusy, onCancel, onReset, locale, text, booking, common } = props;
  const { status, date, time, deposit, balance } = appointment;
  const service = getService(appointment.serviceId);
  const labels = booking.deposit;
  const depositLabel = appointment.depositPaid
    ? booking.confirmed.paidDeposit
    : fill(labels.deposit, { percent: DEPOSIT_PERCENT });
  const rows = [
    { label: text.reference, value: appointment.reference },
    { label: text.status, value: text.statuses[status] },
    { label: labels.service, value: service.name[locale] },
    { label: labels.stylist, value: getStylistName(appointment.stylistId, locale, booking) },
    { label: labels.when, value: `${formatLongDate(date, booking.time, common)}, ${time}` },
    { label: depositLabel, value: formatMNT(deposit) },
  ];
  // Nothing is left to pay once the booking is off.
  if (status === "PAID" || status === "PENDING") {
    rows.push({ label: labels.balance, value: formatAmount(balance, service, common) });
  }

  return (
    <>
      {/* Remounted when the status changes, which moves focus here from the cancel button. */}
      <StepHeading key={status} text={text.details} />
      <dl className="mt-5">
        <SummaryRows rows={rows} />
      </dl>
      <p role="status" className="border-t border-brass/55 pt-4 text-sm leading-[1.65]">
        {fill(text.messages[getMessage(appointment)], {
          amount: formatMNT(deposit),
          hours: REFUND_NOTICE_HOURS,
        })}
      </p>
      {appointment.cancellation && (
        <CancelSection isBusy={isBusy} onCancel={onCancel} text={text} />
      )}
      <button
        type="button"
        aria-disabled={isBusy}
        onClick={() => {
          if (!isBusy) onReset();
        }}
        className={`${quietButton} mt-3 min-h-11`}
      >
        {text.another}
      </button>
    </>
  );
}
