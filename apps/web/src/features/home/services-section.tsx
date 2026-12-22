import { DEPOSIT_PERCENT, services } from "@suvd/shared";
import type { Locale, ServiceCategory } from "@suvd/shared";
import Image from "next/image";
import manicure from "@/assets/manicure.webp";
import { SectionHeading } from "@/components/section-heading";
import type { CommonText, HomeText } from "@/content/types";
import { fill } from "@/lib/text";
import { grid, wrap } from "./layout-classes";
import { ServiceRow } from "./service-row";

const categories: readonly ServiceCategory[] = ["hair", "nails", "brows-lashes"];

interface ServicesSectionProps {
  locale: Locale;
  text: HomeText["services"];
  common: CommonText;
}

/** Set like a printed menu, with the photo lying across the edge of the sheet. */
export function ServicesSection({ locale, text, common }: ServicesSectionProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="scroll-mt-20 overflow-x-clip pt-20 desk:pt-[132px]"
    >
      <div className={`${wrap} ${grid}`}>
        <div className="relative z-1 desk:col-span-4 desk:pt-14">
          <SectionHeading id="services-heading" className="text-[40px] leading-none desk:text-[64px]">
            {text.heading}
          </SectionHeading>
          <p className="mt-4 text-[13px] leading-[1.65] text-muted desk:mt-6 desk:max-w-[270px] desk:text-sm">
            {fill(text.note, { percent: DEPOSIT_PERCENT })}
          </p>
          <Image
            src={manicure}
            alt={text.photo}
            unoptimized
            className="photo-unclip mt-9 ml-auto aspect-4/3 w-[70%] bg-blush-deep object-cover desk:mt-24 desk:ml-0 desk:aspect-3/4 desk:w-[calc(100%+88px)] desk:max-w-none"
          />
        </div>
        <div className="bleed-left bleed-right -mt-16 bg-blush px-6 pt-24 pb-12 desk:col-span-8 desk:mt-0 desk:ml-0 desk:py-14 desk:pr-[max(3rem,calc(50vw-572px))] desk:pl-[136px]">
          {categories.map((category) => (
            <div key={category} className="mt-9 first:mt-0 desk:mt-11">
              <h3 className="mb-2 text-[13px] font-semibold text-wine desk:text-sm">
                {common.categories[category]}
              </h3>
              <ul>
                {services
                  .filter((service) => service.category === category)
                  .map((service) => (
                    <ServiceRow
                      key={service.id}
                      service={service}
                      locale={locale}
                      common={common}
                      bookLabel={text.book}
                    />
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
