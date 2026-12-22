import { salon } from "@suvd/shared";
import type { Locale } from "@suvd/shared";
import Link from "next/link";
import { Emphasis } from "@/components/emphasis";
import { Logo } from "@/components/logo";
import { dictionary } from "@/content/dictionary";
import { LanguageSwitch } from "@/features/home/language-switch";
import { wrap } from "@/features/home/layout-classes";
import { SiteFooter } from "@/features/home/site-footer";
import { getPath } from "@/lib/paths";
import { ManageBooking } from "./manage-booking";

export function ManageView({ locale }: { locale: Locale }) {
  const { common, home, booking, manage } = dictionary[locale];
  return (
    <>
      <header className="border-b border-brass/45">
        <div className={`${wrap} flex min-h-[72px] items-center justify-between desk:min-h-[84px]`}>
          <Link href={getPath(locale)} className="inline-flex min-h-[52px] items-center">
            <Logo name={salon.name[locale]} className="text-[21px] desk:text-[25px]" />
          </Link>
          <LanguageSwitch locale={locale} label={home.language} path="/booking" />
        </div>
      </header>
      <main className={`${wrap} pt-10 desk:pt-20`}>
        <div className="mx-auto max-w-[560px]">
          <h1 className="font-display text-[36px] leading-[1.1] font-light text-wine desk:text-[52px] desk:leading-[1.05]">
            <Emphasis text={manage.heading} />
          </h1>
          <p className="mt-3 mb-7 text-[15px] leading-[1.65] text-muted-strong">{manage.body}</p>
          <ManageBooking locale={locale} text={manage} booking={booking} common={common} />
        </div>
      </main>
      <SiteFooter locale={locale} text={home.footer} />
    </>
  );
}
