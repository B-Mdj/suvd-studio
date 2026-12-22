import { getService } from "@suvd/shared";
import { fill, formatAmount } from "@/lib/text";
import type { StepProps } from "./step-props";
import { getStylistName } from "./stylist-name";

/** The choices so far, until the deposit step lists them in full. */
export function FooterSummary({ state, locale, text, common }: Omit<StepProps, "dispatch">) {
  const { stage, draft } = state;
  if (!draft.serviceId || stage === "deposit") return null;
  const service = getService(draft.serviceId);
  const parts = [
    service.name[locale],
    fill(common.minutes, { count: service.durationMin }),
    formatAmount(service.price, service, common),
  ];
  if (stage === "time" || stage === "details") {
    parts.push(getStylistName(draft.stylistId, locale, text));
  }
  return <p className="text-xs leading-[1.5] text-paper/80">{parts.join(" · ")}</p>;
}
