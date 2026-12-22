import type { Locale, Service } from "@suvd/shared";
import type { CommonText } from "@/content/types";
import { BookButton } from "@/features/booking/book-button";
import { fill, formatAmount } from "@/lib/text";

interface ServiceRowProps {
  service: Service;
  locale: Locale;
  common: CommonText;
  bookLabel: string;
}

export function ServiceRow({ service, locale, common, bookLabel }: ServiceRowProps) {
  const name = service.name[locale];
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1 border-t border-brass/55 pt-[18px] pb-2 last:border-b desk:grid-cols-[minmax(0,1fr)_76px_120px_84px] desk:gap-x-6 desk:pt-[22px] desk:pb-[18px]">
      <h4 className="font-display text-[21px] leading-tight font-medium desk:text-[23px]">{name}</h4>
      <span className="text-right text-[15px] whitespace-nowrap tabular-nums desk:col-start-3 desk:text-base">
        {formatAmount(service.price, service, common)}
      </span>
      <p className="col-span-2 text-sm leading-[1.6] text-muted desk:col-span-1 desk:col-start-1 desk:row-start-2">
        {service.description[locale]}
      </p>
      <span className="self-center text-[13px] text-muted desk:col-start-2 desk:row-start-1 desk:self-baseline desk:text-sm">
        {fill(common.minutes, { count: service.durationMin })}
      </span>
      <BookButton
        serviceId={service.id}
        label={`${bookLabel}: ${name}`}
        className="text-link inline-flex min-h-11 items-center justify-self-end text-sm text-wine hover:text-wine-dark desk:col-start-4 desk:row-span-2 desk:row-start-1"
      >
        {bookLabel}
      </BookButton>
    </li>
  );
}
