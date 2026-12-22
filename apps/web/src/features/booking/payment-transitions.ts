import type { ApiFailure } from "@/lib/api";
import type { BookingState, Notice } from "./booking-state";

function chooseTime(state: BookingState, notice: Notice | null): BookingState {
  return {
    ...state,
    stage: "time",
    direction: "back",
    payment: "idle",
    draft: { ...state.draft, time: null },
    notice,
  };
}

/** Back to choosing a time, keeping everything else the customer entered. */
export function abandonHold(state: BookingState): BookingState {
  return { ...chooseTime(state, null), hold: null };
}

export function failHold(state: BookingState, failure: ApiFailure): BookingState {
  if (failure.kind === "slotTaken") return chooseTime(state, "slotTaken");
  if (failure.kind === "validation" && (failure.fields.date || failure.fields.time)) {
    return chooseTime(state, "timeInvalid");
  }
  const isKnown = failure.kind === "network" || failure.kind === "rateLimited";
  return { ...state, payment: "idle", notice: isKnown ? failure.kind : "server" };
}
