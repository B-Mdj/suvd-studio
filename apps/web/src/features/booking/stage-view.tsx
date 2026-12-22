import type { ComponentType } from "react";
import type { BookingState } from "./booking-state";
import type { StepProps } from "./step-props";
import { ConfirmedStep } from "./steps/confirmed-step";
import { DepositStep } from "./steps/deposit-step";
import { DetailsStep } from "./steps/details-step";
import { ServiceStep } from "./steps/service-step";
import { StylistStep } from "./steps/stylist-step";
import { TimeStep } from "./steps/time-step";

const stages: Record<BookingState["stage"], ComponentType<StepProps>> = {
  service: ServiceStep,
  stylist: StylistStep,
  time: TimeStep,
  details: DetailsStep,
  deposit: DepositStep,
  confirmed: ConfirmedStep,
};

export function StageView(props: StepProps) {
  const { state, text } = props;
  const Stage = stages[state.stage];
  return (
    <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-6 pt-5 pb-6">
      <div role="alert" className="text-sm leading-[1.5] text-alert not-empty:mb-4">
        {state.notice && text.notices[state.notice]}
      </div>
      <div className={state.direction === "back" ? "step-back" : "step-forward"}>
        <Stage {...props} />
      </div>
    </div>
  );
}
