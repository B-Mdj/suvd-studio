import { salon } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import Link from "next/link";
import { Logo } from "@/components/logo";
import type { HomeText } from "@/content/types";
import { BookButton } from "@/features/booking/book-button";
import { getPath } from "@/lib/paths";
import { LanguageSwitch } from "./language-switch";
import { primaryButton, wrap } from "./layout-classes";
import { SiteNav } from "./site-nav";

/** The negative `top` lets the padding scroll away, so the bar gets smaller without resizing. */
export function SiteHeader({ locale, text }: { locale: Locale; text: HomeText }) {
  return (
    <>
      <header className="sticky -top-2 z-10 bg-paper pt-2 desk:-top-6 desk:pt-6">
        <div className={`${wrap} flex min-h-[60px] items-center gap-1.5 desk:min-h-16 desk:gap-10`}>
          <Link href={getPath(locale)} className="mr-auto inline-flex min-h-[52px] items-center">
            <Logo name={salon.name[locale]} className="text-[21px] desk:text-[25px]" />
          </Link>
          <SiteNav text={text.nav} className="hidden gap-9 desk:flex" />
          <LanguageSwitch locale={locale} label={text.language} />
          <BookButton
            className={`${primaryButton} min-h-11 px-3.5 text-[13px] desk:px-[22px] desk:text-sm`}
          >
            {text.bookShort}
          </BookButton>
        </div>
        <div aria-hidden className="header-line absolute inset-x-0 bottom-0 h-px bg-brass/45" />
      </header>
      <SiteNav text={text.nav} className={`${wrap} flex gap-[22px] desk:hidden`} />
    </>
  );
}
