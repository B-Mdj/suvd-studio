import { salon } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import Image from "next/image";
import salonMirror from "@/assets/salon-mirror.webp";
import { SectionHeading } from "@/components/section-heading";
import type { CommonText, HomeText } from "@/content/types";
import { getHoursRows } from "./hours-rows";
import { grid, wrap } from "./layout-classes";

interface VisitSectionProps {
  locale: Locale;
  text: HomeText["visit"];
  common: CommonText;
}

export function VisitSection({ locale, text, common }: VisitSectionProps) {
  return (
    <section
      aria-labelledby="visit-heading"
      className="mt-[88px] bg-blush py-14 desk:mt-0 desk:py-[120px]"
    >
      <div className={`${wrap} ${grid} desk:items-center`}>
        <Image
          src={salonMirror}
          alt={text.photo}
          unoptimized
          className="hidden aspect-5/4 w-full bg-blush-deep object-cover desk:col-span-5 desk:block"
        />
        <div className="desk:col-span-5 desk:col-start-7">
          <SectionHeading id="visit-heading" text={text.heading} />
          <address className="mt-6 text-[15px] leading-[1.7] not-italic desk:mt-7 desk:text-base desk:leading-[1.75]">
            {salon.address[locale].map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <span className="text-[13px] text-muted-strong">{text.demoAddress}</span>
          </address>
          <dl className="mt-7 border-b border-brass/60 text-sm desk:mt-8 desk:max-w-[420px]">
            {getHoursRows(common.weekdays).map(({ days, hours }) => (
              <div
                key={days}
                className="flex justify-between border-t border-brass/60 py-2.5 leading-[1.65]"
              >
                <dt>{days}</dt>
                <dd className="tabular-nums">{hours ?? text.closed}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`tel:${salon.phone.e164}`}
            className="mt-7 inline-flex min-h-12 items-center gap-2.5 rounded-[2px] border border-wine px-5 text-[15px] font-semibold text-wine tabular-nums transition-colors duration-300 hover:bg-wine hover:text-paper motion-reduce:transition-none desk:mt-8 desk:min-h-[50px] desk:px-[22px]"
          >
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              className="size-4"
            >
              <path d="M3.5 1.5h2.5l1.2 3.2-1.6 1.1a8 8 0 0 0 4.6 4.6l1.1-1.6 3.2 1.2v2.5a1.5 1.5 0 0 1-1.6 1.5A12.5 12.5 0 0 1 2 3.1 1.5 1.5 0 0 1 3.5 1.5z" />
            </svg>
            {text.call} · {salon.phone.display}
          </a>
        </div>
      </div>
    </section>
  );
}
