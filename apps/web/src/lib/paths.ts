import type { Locale } from "@suvd/shared";

export type Path = "/" | "/booking";

/** Mongolian pages sit at the root and English ones under /en. */
export function getPath(locale: Locale, path: Path = "/"): string {
  if (locale === "mn") return path;
  return path === "/" ? "/en" : `/en${path}`;
}
