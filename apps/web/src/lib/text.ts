import { formatMNT } from "@suvd/shared";
import type { Service } from "@suvd/shared";
import type { CommonText } from "@/content/types";

/** Replaces {name} placeholders. */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Formats an amount derived from `service`, marking it as a starting price if needed. */
export function formatAmount(amount: number, service: Service, text: CommonText): string {
  const price = formatMNT(amount);
  return service.priceFrom ? fill(text.priceFrom, { price }) : price;
}
