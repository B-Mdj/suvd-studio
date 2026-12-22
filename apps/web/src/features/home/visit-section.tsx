import { salon } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import Image from "next/image";
import salonMirror from "@/assets/salon-mirror.webp";
import { SectionHeading } from "@/components/section-heading";
import type { CommonText, HomeText } from "@/content/types";
import { getHoursRows, shortHours } from "./hours-rows";
import { grid, wrap } from "./layout-classes";

interface VisitSectionProps {
  locale: Locale;
  text: HomeText["visit"];
  common: CommonText;
}

/** The photo hangs over the top edge. The opening hours are the largest type on the page. */
export function VisitSection({ locale, text, common }: VisitSectionProps) {
  return (
    <section
      aria-labelledby="visit-heading"
      className="mt-44 overflow-x-clip bg-blush pb-16 desk:mt-[260px] desk:pb-24"
    >
      <div className={`${wrap} ${grid} flow-root`}>
        <div className="bleed-left mr-14 -mt-20 desk:col-span-5 desk:mr-0 desk:-mt-28">
          <Image
            src={salonMirror}
            alt={text.photo}
            unoptimized
            className="photo-unclip aspect-5/4 w-full bg-blush-deep object-cover desk:aspect-square"
          />
        </div>
        <div className="mt-12 desk:col-span-6 desk:col-start-7 desk:mt-20">
          <SectionHeading id="visit-heading" className="text-[32px] leading-tight desk:text-[40px]">
            {text.heading}
          </SectionHeading>
          <p
            aria-hidden
            className="drift-in mt-4 -ml-[0.04em] font-display text-[37vw] leading-[0.8] font-light tracking-[-0.05em] whitespace-nowrap text-wine lining-nums desk:mt-8 desk:text-[clamp(130px,16.5vw,244px)]"
          >
            {shortHours}
          </p>
          <div className="mt-9 desk:mt-12 desk:flex desk:flex-wrap desk:gap-x-14 desk:gap-y-5">
            <dl className="text-[15px] leading-[1.7] whitespace-nowrap">
              {getHoursRows(common.weekdays).map(({ days, hours }) => (
                <div key={days} className="flex gap-4">
                  <dt>{days}</dt>
                  <dd className="tabular-nums">{hours ?? text.closed}</dd>
                </div>
              ))}
            </dl>
            <address className="mt-5 text-[15px] leading-[1.7] not-italic desk:mt-0">
              {salon.address[locale].map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <span className="text-[13px] text-muted-strong">{text.demoAddress}</span>
            </address>
          </div>
          <a
            href={`tel:${salon.phone.e164}`}
            className="mt-6 inline-flex min-h-12 items-center text-[17px] font-semibold text-wine tabular-nums desk:mt-9"
          >
            <span className="grow-underline pb-1">
              {text.call}: {salon.phone.display}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
