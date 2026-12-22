import type { BookingText } from "@/content/types";
import { lightButton, quietButton } from "./panel-styles";

interface ConfirmedFooterProps {
  text: BookingText["confirmed"];
  onClose: () => void;
  onRestart: () => void;
}

export function ConfirmedFooter({ text, onClose, onRestart }: ConfirmedFooterProps) {
  return (
    <div className="flex flex-col gap-1 px-6 pt-3.5 pb-[22px]">
      <button type="button" onClick={onClose} className={lightButton}>
        {text.home}
      </button>
      <button type="button" onClick={onRestart} className={`${quietButton} min-h-11`}>
        {text.again}
      </button>
    </div>
  );
}
