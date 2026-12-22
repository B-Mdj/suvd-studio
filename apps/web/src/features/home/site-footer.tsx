import { salon } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import Link from "next/link";
import { Logo } from "@/components/logo";
import type { HomeText } from "@/content/types";
import { getPath } from "@/lib/paths";
import { wrap } from "./layout-classes";

export function SiteFooter({ locale, text }: { locale: Locale; text: HomeText["footer"] }) {
  return (
    <footer className={`${wrap} pt-10 pb-9 desk:pt-[72px] desk:pb-16`}>
      <div aria-hidden className="meander mb-7 desk:mb-12" />
      <div className="flex flex-col gap-3.5 text-[13px] leading-[1.6] desk:flex-row desk:items-end desk:justify-between desk:gap-12">
        <Logo name={salon.name[locale]} className="text-[19px] desk:text-[22px]" />
        <div className="flex max-w-[520px] flex-col gap-3.5 desk:gap-1">
          <Link
            href={getPath(locale, "/booking")}
            className="text-link inline-flex min-h-11 items-center self-start text-wine"
          >
            {text.manage}
          </Link>
          <p className="text-muted-strong">{text.demo}</p>
          <p className="text-muted">{text.madeBy}</p>
        </div>
      </div>
    </footer>
  );
}
