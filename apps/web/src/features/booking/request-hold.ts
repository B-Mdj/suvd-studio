import type { Dispatch } from "react";
import { createAppointment } from "@/lib/api";
import { isSlotHeld, toRequest } from "./booking-state";
import type { BookingAction, BookingState } from "./booking-state";

/** Starts payment, reserving the slot first unless it is already held. */
export async function requestHold(
  state: BookingState,
  dispatch: Dispatch<BookingAction>,
): Promise<void> {
  const request = toRequest(state.draft);
  if (!request) return;
  dispatch({ type: "paymentRequested" });
  if (isSlotHeld(state)) return;
  const result = await createAppointment(request);
  dispatch(
    result.ok
      ? { type: "holdCreated", hold: { request, appointment: result.data } }
      : { type: "holdFailed", failure: result.failure },
  );
}
