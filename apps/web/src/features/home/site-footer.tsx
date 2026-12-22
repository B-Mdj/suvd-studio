import { salon } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import Link from "next/link";
import { Logo } from "@/components/logo";
import type { HomeText } from "@/content/types";
import { getPath } from "@/lib/paths";
import { wrap } from "./layout-classes";

export function SiteFooter({ locale, text }: { locale: Locale; text: HomeText["footer"] }) {
  return (
    <footer className="pt-20 desk:pt-28">
      <div
        className={`${wrap} flex flex-col gap-10 text-[13px] leading-[1.7] desk:flex-row desk:items-end desk:justify-between`}
      >
        <div>
          <p className="font-display text-[44px] leading-none font-light tracking-[-0.015em] text-wine desk:text-[72px]">
            {text.signOff}
          </p>
          <Logo name={salon.name[locale]} className="mt-5 text-[19px] desk:mt-7 desk:text-[22px]" />
        </div>
        <div className="max-w-[320px]">
          <Link
            href={getPath(locale, "/booking")}
            className="inline-flex min-h-11 items-center text-[15px] text-wine"
          >
            <span className="grow-underline pb-0.5">{text.manage}</span>
          </Link>
          <p className="mt-1 text-muted-strong">{text.demo}</p>
          <p className="text-muted">{text.madeBy}</p>
        </div>
      </div>
      <div aria-hidden className="meander mt-14 desk:mt-20" />
    </footer>
  );
}
