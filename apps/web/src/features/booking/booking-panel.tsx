import { useRef } from "react";
import { flushSync } from "react-dom";
import { ConfirmedFooter } from "./confirmed-footer";
import { DialogShell } from "./dialog-shell";
import { PanelFooter } from "./panel-footer";
import { PanelHeader } from "./panel-header";
import { QpaySheet } from "./qpay-sheet";
import { requestHold } from "./request-hold";
import { StageView } from "./stage-view";
import { StepProgress } from "./step-progress";
import type { StepProps } from "./step-props";
import { usePaymentSheet } from "./use-payment-sheet";

export function BookingPanel({ onClose, ...stepProps }: StepProps & { onClose: () => void }) {
  const { state, dispatch, text } = stepProps;
  const { stage } = state;
  const contentRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const { sheet, settle, leave } = usePaymentSheet(state, dispatch, primaryRef);

  // Flushed first: the invalid field is only marked once React has rendered.
  const goNext = (): void => {
    flushSync(() => dispatch({ type: "next" }));
    contentRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  };
  const handleEscape = (): boolean => {
    if (!sheet) return true;
    leave();
    return false;
  };

  return (
    <DialogShell label={text.title} onClose={onClose} onEscape={handleEscape}>
      <div ref={contentRef} inert={sheet !== null} className="flex h-full flex-col">
        <PanelHeader text={text} onClose={onClose} />
        {stage !== "confirmed" && <StepProgress current={stage} text={text} />}
        <StageView key={stage} {...stepProps} />
        {stage === "confirmed" ? (
          <ConfirmedFooter
            text={text.confirmed}
            onClose={onClose}
            onRestart={() => dispatch({ type: "restarted" })}
          />
        ) : (
          <PanelFooter
            {...stepProps}
            onNext={goNext}
            onPay={() => void requestHold(state, dispatch)}
            primaryRef={primaryRef}
          />
        )}
      </div>
      {sheet && <QpaySheet {...sheet} text={text.qpay} onSettled={settle} onLeave={leave} />}
    </DialogShell>
  );
}
