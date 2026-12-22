import type { Locale, Service } from "@suvd/shared";
import { Leader } from "@/components/leader";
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
    <li className="py-1.5">
      <div className="flex items-baseline gap-2.5">
        <h4 className="font-display text-[21px] leading-tight font-medium desk:text-[25px]">
          {name}
        </h4>
        <Leader className="leader-draw" />
        <span className="font-display text-[21px] font-medium whitespace-nowrap lining-nums desk:text-[25px]">
          {formatAmount(service.price, service, common)}
        </span>
      </div>
      <div className="flex items-start justify-between gap-6">
        <p className="pt-1 text-[13px] leading-[1.6] text-muted desk:text-sm">
          {service.description[locale]}
          <span className="ml-2.5 whitespace-nowrap text-ink">
            {fill(common.minutes, { count: service.durationMin })}
          </span>
        </p>
        <BookButton
          serviceId={service.id}
          label={`${bookLabel}: ${name}`}
          className="-mt-1 inline-flex min-h-11 flex-none items-center text-sm text-wine"
        >
          <span className="grow-underline pb-0.5">{bookLabel}</span>
        </BookButton>
      </div>
    </li>
  );
}
