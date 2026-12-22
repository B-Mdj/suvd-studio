import type { Slot } from "@suvd/shared";
import type { BookingText } from "@/content/types";

interface SlotGridProps {
  slots: readonly Slot[];
  selected: string | null;
  /** False until a day is chosen and its free times are known. */
  ready: boolean;
  onSelect: (time: string) => void;
  text: BookingText["time"];
}

const slotStyles = {
  free: "border-paper/45",
  selected: "chosen border-brass-selected bg-brass-selected font-semibold text-wine",
  taken: "cursor-not-allowed border-dashed border-paper/35 text-paper/55 line-through",
  pending: "cursor-not-allowed border-paper/20 text-paper/45",
} as const;

const legend = [
  { key: "free", swatch: "border border-paper/55" },
  { key: "selected", swatch: "bg-brass-selected" },
  { key: "taken", swatch: "border border-dashed border-paper/35" },
] as const;

function getStatus(slot: Slot, selected: string | null, ready: boolean): keyof typeof slotStyles {
  if (!ready) return "pending";
  if (!slot.available) return "taken";
  return slot.time === selected ? "selected" : "free";
}

export function SlotGrid({ slots, selected, ready, onSelect, text }: SlotGridProps) {
  return (
    <>
      <div role="group" aria-label={text.timeGroup} className="grid grid-cols-3 gap-2">
        {slots.map((slot) => {
          const { time } = slot;
          const status = getStatus(slot, selected, ready);
          const selectable = status === "free" || status === "selected";
          return (
            <button
              key={time}
              type="button"
              aria-pressed={status === "selected"}
              aria-disabled={!selectable}
              aria-label={status === "taken" ? `${time}, ${text.taken}` : time}
              onClick={() => {
                if (selectable) onSelect(time);
              }}
              className={`min-h-[46px] rounded-[2px] border text-sm tabular-nums ${slotStyles[status]}`}
            >
              {time}
            </button>
          );
        })}
      </div>
      <div aria-hidden className="mt-[18px] flex flex-wrap gap-4 text-xs text-paper/78">
        {legend.map(({ key, swatch }) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span className={`size-3.5 rounded-[2px] ${swatch}`} />
            {text[key]}
          </span>
        ))}
      </div>
    </>
  );
}
