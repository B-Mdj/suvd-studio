import { team } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import { SectionHeading } from "@/components/section-heading";
import type { HomeText } from "@/content/types";
import { getInitials } from "@/lib/initials";
import { grid, wrap } from "./layout-classes";

export function TeamSection({ locale, text }: { locale: Locale; text: HomeText["team"] }) {
  return (
    <section
      id="team"
      aria-labelledby="team-heading"
      className={`${wrap} ${grid} pt-[88px] desk:pt-0 desk:pb-[140px]`}
    >
      <div className="desk:col-span-4">
        <SectionHeading id="team-heading" text={text.heading} />
        <p className="mt-3 text-sm leading-[1.65] text-muted desk:mt-5 desk:max-w-[300px] desk:leading-[1.7]">
          {text.body}
        </p>
      </div>
      <ul className="mt-7 desk:col-span-7 desk:col-start-6 desk:mt-0 desk:grid desk:grid-cols-3 desk:gap-8">
        {team.map((stylist) => (
          <li
            key={stylist.id}
            className="flex items-start gap-[18px] border-t border-brass/55 py-5 last:border-b desk:flex-col desk:pt-7 desk:pb-0 desk:last:border-b-0"
          >
            <span
              aria-hidden
              className="flex size-14 flex-none items-center justify-center rounded-full border border-brass font-display text-xl font-medium tracking-[0.04em] text-wine desk:size-16 desk:text-[22px]"
            >
              {getInitials(stylist.name[locale])}
            </span>
            <div>
              <h3 className="font-display text-[22px] leading-[1.2] font-medium desk:text-2xl">
                {stylist.name[locale]}
              </h3>
              <p className="mt-0.5 text-[13px] text-muted desk:mt-1">{stylist.role[locale]}</p>
              <p className="mt-2 text-sm leading-[1.6] desk:mt-3.5 desk:leading-[1.65]">
                {stylist.bio[locale]}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
