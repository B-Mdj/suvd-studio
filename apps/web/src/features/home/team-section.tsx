import { team } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import { SectionHeading } from "@/components/section-heading";
import type { HomeText } from "@/content/types";
import { grid, wrap } from "./layout-classes";

/** Stepped across the page, so no two names share an edge. Repeats if the team grows. */
const positions = [
  "desk:col-start-1",
  "ml-12 desk:col-start-7 desk:ml-0 desk:-mt-6",
  "ml-5 desk:col-start-4 desk:ml-0",
];

export function TeamSection({ locale, text }: { locale: Locale; text: HomeText["team"] }) {
  return (
    <section
      id="team"
      aria-labelledby="team-heading"
      className={`${wrap} scroll-mt-20 pt-28 desk:pt-[200px]`}
    >
      <SectionHeading id="team-heading" className="text-[26px] leading-tight desk:text-[32px]">
        {text.heading}
      </SectionHeading>
      <p className="mt-2 max-w-[300px] text-sm leading-[1.7] text-muted desk:max-w-[360px]">
        {text.body}
      </p>
      <ul className={`${grid} mt-14 flex flex-col gap-y-14 desk:mt-20 desk:gap-y-16`}>
        {team.map((stylist, index) => (
          <li
            key={stylist.id}
            className={`desk:col-span-6 ${positions[index % positions.length] ?? ""}`}
          >
            <h3 className="drift-in font-display text-[44px] leading-none font-light tracking-[-0.015em] whitespace-nowrap text-wine desk:text-[clamp(60px,5.9vw,84px)]">
              {stylist.name[locale]}
            </h3>
            <p className="mt-3 text-sm font-semibold desk:mt-5 desk:ml-1.5">
              {stylist.role[locale]}
            </p>
            <p className="mt-1 max-w-[270px] text-sm leading-[1.7] text-muted desk:ml-1.5 desk:max-w-[320px]">
              {stylist.bio[locale]}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
