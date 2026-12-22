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

export function BookingPanel({ onClose, ...stepProps }: StepProps & { onClose: () => void }) {
  const { state, dispatch, text } = stepProps;
  const { stage, payment, hold } = state;
  const contentRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const sheetHold = payment === "waiting" || payment === "paid" ? hold : null;

  // Both flush first: the element to focus only becomes focusable once React has rendered.
  const goNext = (): void => {
    flushSync(() => dispatch({ type: "next" }));
    contentRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  };
  const cancelPayment = (): void => {
    flushSync(() => dispatch({ type: "paymentCancelled" }));
    primaryRef.current?.focus();
  };

  const handleEscape = (): boolean => {
    if (!sheetHold) return true;
    if (payment === "paid") dispatch({ type: "confirmationOpened" });
    else cancelPayment();
    return false;
  };

  return (
    <DialogShell label={text.title} onClose={onClose} onEscape={handleEscape}>
      <div ref={contentRef} inert={sheetHold !== null} className="flex h-full flex-col">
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
      {sheetHold && (
        <QpaySheet
          hold={sheetHold}
          paid={payment === "paid"}
          text={text.qpay}
          onPaid={() => dispatch({ type: "paymentReceived" })}
          onCancel={cancelPayment}
          onView={() => dispatch({ type: "confirmationOpened" })}
        />
      )}
    </DialogShell>
  );
}
