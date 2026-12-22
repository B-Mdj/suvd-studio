import { salon } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import Link from "next/link";
import { Logo } from "@/components/logo";
import type { HomeText } from "@/content/types";
import { BookButton } from "@/features/booking/book-button";
import { getPath } from "@/lib/paths";
import { LanguageSwitch } from "./language-switch";
import { primaryButton, wrap } from "./layout-classes";

const navItem =
  "inline-flex min-h-11 items-center text-sm transition-colors duration-300 hover:text-wine motion-reduce:transition-none";

export function SiteHeader({ locale, text }: { locale: Locale; text: HomeText }) {
  return (
    <header className="desk:border-b desk:border-brass/45">
      <div
        className={`${wrap} flex flex-wrap items-center gap-x-1.5 pt-3 desk:min-h-[84px] desk:gap-x-10 desk:pt-0`}
      >
        <Link
          href={getPath(locale)}
          className="mr-auto inline-flex min-h-[52px] items-center"
        >
          <Logo name={salon.name[locale]} className="text-[21px] desk:text-[25px]" />
        </Link>
        <nav
          aria-label={text.nav.label}
          className="order-last mt-1.5 flex w-full gap-[22px] border-t border-brass/45 desk:order-none desk:mt-0 desk:w-auto desk:gap-9 desk:border-0"
        >
          <a href="#services" className={navItem}>
            {text.nav.services}
          </a>
          <a href="#team" className={navItem}>
            {text.nav.team}
          </a>
          <BookButton className={navItem}>{text.nav.book}</BookButton>
        </nav>
        <div className="flex items-center gap-1.5 desk:gap-5">
          <LanguageSwitch locale={locale} label={text.language} />
          <BookButton
            className={`${primaryButton} min-h-10 px-3.5 text-[13px] desk:min-h-[46px] desk:px-[22px] desk:text-sm`}
          >
            {text.bookShort}
          </BookButton>
        </div>
      </div>
    </header>
  );
}
