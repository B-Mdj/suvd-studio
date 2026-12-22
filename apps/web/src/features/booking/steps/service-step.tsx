import { services } from "@suvd/shared";
import { Leader } from "@/components/leader";
import { fill, formatAmount } from "@/lib/text";
import { optionRow } from "../panel-styles";
import { SelectMark } from "../select-mark";
import { StepHeading } from "../step-heading";
import type { StepProps } from "../step-props";

export function ServiceStep({ state, dispatch, locale, text, common }: StepProps) {
  return (
    <>
      <StepHeading>{text.service.heading}</StepHeading>
      <div className="mt-2 flex flex-col">
        {services.map((service, index) => {
          const startsCategory = service.category !== services[index - 1]?.category;
          return (
            <div key={service.id} className="contents">
              {startsCategory && (
                <h3 className="mt-5 mb-1 text-[13px] font-semibold text-brass-light">
                  {common.categories[service.category]}
                </h3>
              )}
              <button
                type="button"
                aria-pressed={state.draft.serviceId === service.id}
                onClick={() => dispatch({ type: "serviceSelected", serviceId: service.id })}
                className={`${optionRow} min-h-[60px] items-center gap-3.5 py-2`}
              >
                <SelectMark />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-baseline gap-2">
                    <span className="text-[15px] font-medium">{service.name[locale]}</span>
                    <Leader />
                    <span className="text-sm whitespace-nowrap tabular-nums">
                      {formatAmount(service.price, service, common)}
                    </span>
                  </span>
                  <span className="text-xs text-paper/75">
                    {fill(common.minutes, { count: service.durationMin })}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
