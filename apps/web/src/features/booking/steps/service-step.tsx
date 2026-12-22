import { services } from "@suvd/shared";
import { fill, formatAmount } from "@/lib/text";
import { optionRow } from "../panel-styles";
import { StepHeading } from "../step-heading";
import type { StepProps } from "../step-props";

export function ServiceStep({ state, dispatch, locale, text, common }: StepProps) {
  return (
    <>
      <StepHeading text={text.service.heading} />
      <div className="mt-[18px] flex flex-col">
        {services.map((service, index) => {
          const selected = state.draft.serviceId === service.id;
          const startsCategory = service.category !== services[index - 1]?.category;
          return (
            <div key={service.id} className="contents">
              {startsCategory && (
                <h3 className="mt-[18px] mb-1.5 font-display text-[19px] text-brass-light italic">
                  {common.categories[service.category]}
                </h3>
              )}
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => dispatch({ type: "serviceSelected", serviceId: service.id })}
                className={`${optionRow} min-h-20 gap-3.5 py-2.5`}
              >
                <span
                  aria-hidden
                  className={`size-3 flex-none ${
                    selected
                      ? "pearl shadow-[0_0_0_1px_var(--color-brass),0_0_0_4px_rgb(176_141_87/0.25)]"
                      : "rounded-full border border-paper/50"
                  }`}
                />
                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className="text-[15px] font-medium">{service.name[locale]}</span>
                  <span className="text-xs text-paper/75">
                    {fill(common.minutes, { count: service.durationMin })}
                  </span>
                </span>
                <span className="text-sm whitespace-nowrap tabular-nums">
                  {formatAmount(service.price, service, common)}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
