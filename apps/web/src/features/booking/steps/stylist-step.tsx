import { getService, getStylistsForService } from "@suvd/shared";
import { fill } from "@/lib/text";
import type { StylistChoice } from "../booking-state";
import { optionRow } from "../panel-styles";
import { SelectMark } from "../select-mark";
import { StepHeading } from "../step-heading";
import type { StepProps } from "../step-props";

interface Option {
  id: StylistChoice;
  name: string;
  role: string;
}

export function StylistStep({ state, dispatch, locale, text }: StepProps) {
  const { serviceId, stylistId } = state.draft;
  if (!serviceId) return null;

  const options: Option[] = [
    ...getStylistsForService(serviceId).map((stylist) => ({
      id: stylist.id,
      name: stylist.name[locale],
      role: stylist.role[locale],
    })),
    { id: "any", name: text.stylist.any, role: text.stylist.anyRole },
  ];

  return (
    <>
      <StepHeading>{text.stylist.heading}</StepHeading>
      <p className="mt-1.5 mb-[18px] text-[13px] leading-[1.6] text-paper/78">
        {fill(text.stylist.body, { service: getService(serviceId).name[locale] })}
      </p>
      <div className="flex flex-col">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={stylistId === option.id}
            onClick={() => dispatch({ type: "stylistSelected", stylistId: option.id })}
            className={`${optionRow} min-h-[88px] items-center gap-4 py-3`}
          >
            <SelectMark />
            <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className="font-display text-[28px] leading-none">{option.name}</span>
              <span className="text-xs text-paper/75">{option.role}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
