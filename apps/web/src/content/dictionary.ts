import type { Locale } from "@suvd/shared";
import { en } from "./en";
import { mn } from "./mn";
import type { Dictionary } from "./types";

/** All UI text. Service, stylist and contact text lives in @suvd/shared. */
export const dictionary: Readonly<Record<Locale, Dictionary>> = { mn, en };
