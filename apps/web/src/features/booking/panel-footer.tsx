import { formatMNT, getService, splitPrice } from "@suvd/shared";
import type { RefObject } from "react";
import { fill } from "@/lib/text";
import { canContinue } from "./booking-state";
import type { BookingState } from "./booking-state";
import { FooterSummary } from "./footer-summary";
import { lightButton, quietButton } from "./panel-styles";
import type { StepProps } from "./step-props";

interface PanelFooterProps extends StepProps {
  onNext: () => void;
  onPay: () => void;
  primaryRef: RefObject<HTMLButtonElement | null>;
}

function getPrimaryLabel(
  { stage, payment, draft }: BookingState,
  actions: StepProps["text"]["actions"],
): string {
  if (stage !== "deposit" || !draft.serviceId) return actions.next;
  if (payment === "creating") return actions.paying;
  const { deposit } = splitPrice(getService(draft.serviceId).price);
  return fill(actions.pay, { amount: formatMNT(deposit) });
}

export function PanelFooter({ onNext, onPay, primaryRef, ...stepProps }: PanelFooterProps) {
  const { state, dispatch, text } = stepProps;
  const isBusy = state.payment === "creating";
  const disabled = isBusy || !canContinue(state);

  return (
    <div className="flex flex-col gap-3 border-t border-brass/55 bg-wine-deep px-6 pt-3.5 pb-[22px]">
      <FooterSummary {...stepProps} />
      <div className="flex items-center gap-2">
        {state.stage !== "service" && (
          <button
            type="button"
            aria-disabled={isBusy}
            onClick={() => {
              if (!isBusy) dispatch({ type: "back" });
            }}
            className={`${quietButton} min-h-12 pr-4 pl-1`}
          >
            {text.actions.back}
          </button>
        )}
        <button
          ref={primaryRef}
          type="button"
          aria-disabled={disabled}
          onClick={() => {
            if (disabled) return;
            if (state.stage === "deposit") onPay();
            else onNext();
          }}
          className={`${lightButton} flex-1`}
        >
          {getPrimaryLabel(state, text.actions)}
        </button>
      </div>
    </div>
  );
}
