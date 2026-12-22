import type { Locale } from "@suvd/shared";
import Link from "next/link";
import { getPath } from "@/lib/paths";
import type { Path } from "@/lib/paths";

const options = [
  { locale: "mn", short: "MN", name: "Монгол" },
  { locale: "en", short: "EN", name: "English" },
] as const satisfies readonly { locale: Locale; short: string; name: string }[];

interface LanguageSwitchProps {
  locale: Locale;
  label: string;
  /** The current page, so switching stays on it. */
  path?: Path;
}

export function LanguageSwitch({ locale, label, path }: LanguageSwitchProps) {
  return (
    <ul aria-label={label} className="flex items-center text-xs desk:text-[13px]">
      {options.map((option) => (
        <li
          key={option.locale}
          className="flex items-center desk:not-first:before:text-brass desk:not-first:before:content-['/'/'']"
        >
          <Link
            href={getPath(option.locale, path)}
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
