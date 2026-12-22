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

export function ServicesSection({ locale, text, common }: ServicesSectionProps) {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={`${wrap} pt-[88px] desk:pt-0 desk:pb-[140px]`}
    >
      <div aria-hidden className="meander mb-10 desk:mb-24" />
      <div className={grid}>
        <div className="desk:col-span-4">
          <SectionHeading id="services-heading" text={text.heading} />
          <p className="mt-3 text-[13px] leading-[1.6] text-muted desk:mt-5 desk:max-w-[300px] desk:text-sm desk:leading-[1.7]">
            {fill(text.note, { percent: DEPOSIT_PERCENT })}
          </p>
          <Image
            src={manicure}
            alt={text.photo}
            unoptimized
            className="mt-16 hidden aspect-3/4 w-[78%] bg-blush object-cover desk:block"
          />
        </div>
        <div className="desk:col-span-7 desk:col-start-6">
          {categories.map((category) => (
            <div key={category} className="mt-11 desk:mt-16 desk:first:mt-0">
              <h3 className="mb-1 font-display text-2xl text-wine italic desk:mb-2 desk:text-[28px]">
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
      <div className="mt-20 mr-10 desk:hidden">
        <Image
          src={manicure}
          alt={text.photo}
          unoptimized
          className="aspect-square w-full bg-blush object-cover"
        />
      </div>
    </section>
  );
}
