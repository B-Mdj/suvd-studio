import { getService, getStylistsForService } from "@suvd/shared";
import { getInitials } from "@/lib/initials";
import { fill } from "@/lib/text";
import type { StylistChoice } from "../booking-state";
import { optionRow } from "../panel-styles";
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
      <StepHeading text={text.stylist.heading} />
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
            className={`${optionRow} group min-h-24 gap-4 py-3`}
          >
            <span
              aria-hidden
              className="flex size-[46px] flex-none items-center justify-center rounded-full border border-paper/55 font-display text-lg font-medium tracking-[0.04em] group-aria-pressed:border-brass-selected group-aria-pressed:bg-brass-selected group-aria-pressed:text-wine"
            >
              {option.id === "any" ? (
                <span className="pearl size-2.5" />
              ) : (
                getInitials(option.name)
              )}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <span className="text-[15px] font-medium">{option.name}</span>
              <span className="text-xs text-paper/75">{option.role}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
