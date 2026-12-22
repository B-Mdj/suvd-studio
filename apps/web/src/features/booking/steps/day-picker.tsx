import { isOpenOn } from "@suvd/shared";
import type { BookingText, CommonText } from "@/content/types";
import { formatLongDate, getDayOfMonth, getMonthName, getWeekday } from "@/lib/dates";

interface DayPickerProps {
  /** The first one is today. */
  dates: readonly string[];
  selected: string | null;
  onSelect: (date: string) => void;
  text: BookingText["time"];
  common: CommonText;
}

export function DayPicker({ dates, selected, onSelect, text, common }: DayPickerProps) {
  const months = [...new Set(dates.map((date) => getMonthName(date, text)))].join(" – ");
  return (
    <>
      <p className="mb-2.5 text-[13px] text-paper/78">{months}</p>
      <div
        role="group"
        aria-label={text.dayGroup}
        className="-mx-6 flex snap-x snap-proximity scroll-px-6 gap-2 overflow-x-auto px-6 pt-0.5 pb-2.5"
      >
        {dates.map((date, index) => {
          const closed = !isOpenOn(date);
          const note = closed ? text.closed : index === 0 ? text.today : "";
          return (
            <button
              key={date}
              type="button"
              aria-pressed={selected === date}
              aria-disabled={closed}
              aria-label={[formatLongDate(date, text, common), note].filter(Boolean).join(", ")}
              onClick={() => {
                if (!closed) onSelect(date);
              }}
              className="flex min-h-[76px] w-[54px] flex-none snap-start flex-col items-center justify-center gap-[3px] rounded-[2px] border border-paper/40 aria-disabled:cursor-not-allowed aria-disabled:border-dashed aria-disabled:border-paper/28 aria-disabled:text-paper/50 aria-pressed:chosen aria-pressed:border-brass-selected aria-pressed:bg-brass-selected aria-pressed:text-wine"
            >
              <span className="text-xs tracking-[0.02em]">
                {text.weekdaysShort[getWeekday(date)]}
              </span>
              <span className="font-display text-2xl leading-none lining-nums">
                {getDayOfMonth(date)}
              </span>
              <span className="min-h-[13px] text-[10px] leading-[1.3]">{note}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
