import type { Slot } from "@suvd/shared";
import type { BookingText } from "@/content/types";
import { quietButton } from "../panel-styles";
import type { Availability } from "../use-availability";
import { SlotGrid } from "./slot-grid";

interface SlotSectionProps {
  status: Availability["status"];
  slots: readonly Slot[];
  selected: string | null;
  onSelect: (time: string) => void;
  onRetry: () => void;
  text: BookingText;
}

export function SlotSection(props: SlotSectionProps) {
  const { status, slots, selected, onSelect, onRetry, text } = props;
  const isReady = status === "ready";
  const isFull = isReady && !slots.some(({ available }) => available);

  return (
    <>
      <p role="status" className="text-sm leading-[1.6] not-empty:mb-3">
        {status === "loading" && text.time.loading}
        {status === "failed" && text.time.failed}
        {isFull && text.time.none}
      </p>
      {status === "failed" && (
        <button type="button" onClick={onRetry} className={`${quietButton} min-h-11`}>
          {text.actions.retry}
        </button>
      )}
      {status !== "failed" && !isFull && (
        <SlotGrid
          slots={slots}
          selected={selected}
          ready={isReady}
          onSelect={onSelect}
          text={text.time}
        />
      )}
    </>
  );
}
