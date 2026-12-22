import {
  DEPOSIT_PERCENT,
  REFUND_NOTICE_HOURS,
  formatMNT,
  getService,
  splitPrice,
} from "@suvd/shared";
import { formatLongDate } from "@/lib/dates";
import { fill, formatAmount } from "@/lib/text";
import { StepHeading } from "../step-heading";
import type { StepProps } from "../step-props";
import { getStylistName } from "../stylist-name";
import { SummaryRows } from "../summary-rows";

export function DepositStep({ state, locale, text, common }: StepProps) {
  const { serviceId, stylistId, date, time } = state.draft;
  if (!serviceId || !date || !time) return null;

  const service = getService(serviceId);
  const { deposit, balance } = splitPrice(service.price);
  const label = text.deposit;

  return (
    <>
      <StepHeading>{label.heading}</StepHeading>
      <p className="mt-1.5 mb-[18px] text-[13px] leading-[1.6] text-paper/78">
        {fill(label.body, { percent: DEPOSIT_PERCENT })}
      </p>
      <dl>
        <SummaryRows
          rows={[
            { label: label.service, value: service.name[locale] },
            { label: label.stylist, value: getStylistName(stylistId, locale, text) },
            { label: label.when, value: `${formatLongDate(date, text.time, common)}, ${time}` },
            { label: label.duration, value: fill(common.minutes, { count: service.durationMin }) },
            { label: label.total, value: formatAmount(service.price, service, common) },
          ]}
        />
        <div className="flex mt-3 items-baseline justify-between gap-4 border-y border-brass py-3.5">
          <dt className="text-sm font-semibold">
            {fill(label.deposit, { percent: DEPOSIT_PERCENT })}
          </dt>
          <dd className="font-display text-[28px] lining-nums tabular-nums">
            {formatMNT(deposit)}
          </dd>
        </div>
        <div className="flex justify-between gap-4 py-3">
          <dt className="text-[13px] text-paper/78">{label.balance}</dt>
          <dd className="text-sm tabular-nums">{formatAmount(balance, service, common)}</dd>
        </div>
      </dl>
      <p className="mt-3.5 text-xs leading-[1.6] text-paper/75">
        {fill(label.refund, { hours: REFUND_NOTICE_HOURS })}
      </p>
    </>
  );
}
