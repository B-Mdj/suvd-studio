import { getSalonClock, getService, isOpenOn } from "@suvd/shared";
import { useEffect, useState } from "react";
import { formatLongDate, getDateRange } from "@/lib/dates";
import { getSlots } from "../get-slots";
import { StepHeading } from "../step-heading";
import type { StepProps } from "../step-props";
import { useAvailability } from "../use-availability";
import { DayPicker } from "./day-picker";
import { SlotSection } from "./slot-section";

const DAYS_SHOWN = 14;

export function TimeStep({ state, dispatch, text, common }: StepProps) {
  const { serviceId, stylistId, date, time } = state.draft;
  const [now] = useState(() => new Date());
  const { availability, retry } = useAvailability(
    serviceId && stylistId && date ? { serviceId, stylistId, date } : null,
  );

  const dates = getDateRange(getSalonClock(now).date, DAYS_SHOWN);
  const held = state.hold?.request;
  const ownsSlotOnDate =
    held?.serviceId === serviceId && held?.stylistId === stylistId && held?.date === date;
  const slots = getSlots({
    // Before a day is chosen, preview a full day's times.
    date: date ?? dates.slice(1).find(isOpenOn) ?? "",
    durationMin: serviceId ? getService(serviceId).durationMin : 0,
    freeTimes: availability.status === "ready" ? availability.times : [],
    ownTime: ownsSlotOnDate ? (held?.time ?? null) : null,
    now,
  });
  const isStale =
    availability.status === "ready" &&
    time !== null &&
    !slots.some((slot) => slot.time === time && slot.available);

  // A time chosen earlier can be taken, or pass, while the panel is closed.
  useEffect(() => {
    if (isStale) dispatch({ type: "timeUnavailable" });
  }, [isStale, dispatch]);

  return (
    <>
      <StepHeading text={text.time.heading} />
      <div className="mt-[18px]">
        <DayPicker
          dates={dates}
          selected={date}
          onSelect={(selected) => dispatch({ type: "dateSelected", date: selected })}
          text={text.time}
          common={common}
        />
      </div>
      <div className="mt-3.5 mb-[18px] h-px bg-brass/60" />
      <p className="mb-3 text-[13px] text-paper/78">
        {date ? formatLongDate(date, text.time, common) : text.time.chooseDay}
      </p>
      <SlotSection
        status={availability.status}
        slots={slots}
        selected={time}
        onSelect={(selected) => dispatch({ type: "timeSelected", time: selected })}
        onRetry={retry}
        text={text}
      />
    </>
  );
}
