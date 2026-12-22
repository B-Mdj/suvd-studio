import { formatMNT, getService } from "@suvd/shared";
import Link from "next/link";
import { Emphasis } from "@/components/emphasis";
import { formatLongDate } from "@/lib/dates";
import { getPath } from "@/lib/paths";
import { fill, formatAmount } from "@/lib/text";
import { quietButton } from "../panel-styles";
import { StepHeading } from "../step-heading";
import type { StepProps } from "../step-props";
import { getStylistName } from "../stylist-name";
import { SummaryRows } from "../summary-rows";

export function ConfirmedStep({ state, locale, text, common }: StepProps) {
  if (!state.hold) return null;
  const { request, appointment } = state.hold;
  const service = getService(request.serviceId);
  const when = `${formatLongDate(request.date, text.time, common)}, ${request.time}`;
  const rows = [
    { label: text.deposit.service, value: service.name[locale] },
    { label: text.deposit.stylist, value: getStylistName(appointment.stylistId, locale, text) },
    { label: text.deposit.when, value: when },
    { label: text.confirmed.paidDeposit, value: formatMNT(appointment.deposit) },
    { label: text.deposit.balance, value: formatAmount(appointment.balance, service, common) },
  ];

  return (
    <div className="pt-7">
      <span
        aria-hidden
        className="pearl pearl-sheen pearl-grow sheen-once block size-16 origin-top-left shadow-[0_0_0_1px_var(--color-brass)]"
      />
      <StepHeading className="mt-7 mb-2 text-[40px] leading-[1.02]">
        <Emphasis text={text.confirmed.heading} />
      </StepHeading>
      <p className="mb-[22px] text-sm leading-[1.65] text-paper/80">
        {fill(text.confirmed.thanks, { name: request.name })}
      </p>
      <dl>
        <SummaryRows rows={rows} />
      </dl>
      <p className="mt-[22px] flex items-center justify-between gap-3 rounded-[2px] border border-brass px-[18px] py-4">
        <span className="text-xs text-paper/80">{text.confirmed.reference}</span>
        <span className="text-[17px] font-semibold tracking-[0.08em] tabular-nums">
          {appointment.reference}
        </span>
      </p>
      <Link
        href={getPath(locale, "/booking")}
        className={`${quietButton} mt-3 inline-flex min-h-11 items-center`}
      >
        {text.confirmed.manage}
      </Link>
    </div>
  );
}
