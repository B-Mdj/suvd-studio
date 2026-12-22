import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { ManageText } from "@/content/types";
import { lightButton, quietButton } from "@/features/booking/panel-styles";

interface CancelSectionProps {
  isBusy: boolean;
  onCancel: () => void;
  text: ManageText;
}

/** Asks once more before cancelling, because it cannot be undone. */
export function CancelSection({ isBusy, onCancel, text }: CancelSectionProps) {
  const [isAsking, setIsAsking] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);

  // Flushed first, so the button to focus has been rendered.
  const ask = (): void => {
    flushSync(() => setIsAsking(true));
    keepRef.current?.focus();
  };
  const keep = (): void => {
    if (isBusy) return;
    flushSync(() => setIsAsking(false));
    cancelRef.current?.focus();
  };

  if (!isAsking) {
    return (
      <button ref={cancelRef} type="button" onClick={ask} className={`${lightButton} mt-5 w-full`}>
        {text.cancel}
      </button>
    );
  }
  return (
    <div
      role="group"
      aria-labelledby="cancel-question"
      className="mt-5 rounded-[2px] border border-brass px-[18px] py-4"
    >
      <p id="cancel-question" className="text-[15px] font-semibold">
        {text.confirm}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          type="button"
          aria-disabled={isBusy}
          onClick={() => {
            if (!isBusy) onCancel();
          }}
          className={lightButton}
        >
          {isBusy ? text.cancelling : text.confirmYes}
        </button>
        <button
          ref={keepRef}
          type="button"
          aria-disabled={isBusy}
          onClick={keep}
          className={`${quietButton} min-h-11`}
        >
          {text.confirmNo}
        </button>
      </div>
    </div>
  );
}
