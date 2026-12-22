import type { Locale } from "@suvd/shared";
import Link from "next/link";

const options = [
  { locale: "mn", href: "/", short: "MN", name: "Монгол" },
  { locale: "en", href: "/en", short: "EN", name: "English" },
] as const satisfies readonly { locale: Locale; href: string; short: string; name: string }[];

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  return (
    <ul aria-label={label} className="flex items-center text-xs desk:text-[13px]">
      {options.map((option) => (
        <li
          key={option.locale}
          className="flex items-center desk:not-first:before:text-brass desk:not-first:before:content-['/'/'']"
        >
          <Link
            href={option.href}
            lang={option.locale}
            aria-label={`${option.short}, ${option.name}`}
            aria-current={option.locale === locale ? "true" : undefined}
            className={`inline-flex min-h-11 min-w-7 items-center justify-center desk:min-w-9 ${
              option.locale === locale ? "text-link font-semibold" : "text-muted hover:text-wine"
            }`}
          >
            {option.short}
          </Link>
        </li>
      ))}
    </ul>
  );
}
