import { createAppointmentSchema, getStylistsForService } from "@suvd/shared";
import type { CreateAppointment, CreateAppointmentResponse, ServiceId } from "@suvd/shared";
import type { BookingText } from "@/content/types";
import type { ApiFailure } from "@/lib/api";
import { getDetailErrors } from "./detail-errors";
import { abandonHold, failHold } from "./payment-transitions";

export const steps = ["service", "stylist", "time", "details", "deposit"] as const;
export type Step = (typeof steps)[number];

export type StylistChoice = CreateAppointment["stylistId"];
export type DetailField = "name" | "phone" | "note";
export type Notice = keyof BookingText["notices"];

export interface Draft extends Record<DetailField, string> {
  serviceId: ServiceId | null;
  stylistId: StylistChoice | null;
  date: string | null;
  time: string | null;
}

/** Why a payment did not lead to a booking. */
export type PaymentRejection = "late" | "cancelled";

/** An appointment the API has reserved, and what was sent to get it. */
export interface Hold {
  request: CreateAppointment;
  appointment: CreateAppointmentResponse;
}

export interface BookingState {
  stage: Step | "confirmed";
  /** Which way the last step change went, for its animation. */
  direction: "forward" | "back";
  draft: Draft;
  hold: Hold | null;
  payment: "idle" | "creating" | "waiting" | "paid" | PaymentRejection;
  showErrors: boolean;
  notice: Notice | null;
}

export type BookingAction =
  | { type: "opened"; serviceId?: ServiceId }
  | { type: "closed" }
  | { type: "serviceSelected"; serviceId: ServiceId }
  | { type: "stylistSelected"; stylistId: StylistChoice }
  | { type: "dateSelected"; date: string }
  | { type: "timeSelected"; time: string }
  | { type: "timeUnavailable" }
  | { type: "detailEdited"; field: DetailField; value: string }
  | { type: "next" }
  | { type: "back" }
  | { type: "paymentRequested" }
  | { type: "holdCreated"; hold: Hold }
  | { type: "holdFailed"; failure: ApiFailure }
  | { type: "paymentCancelled" }
  | { type: "paymentReceived" }
  | { type: "paymentRejected"; reason: PaymentRejection }
  | { type: "newTimeRequested" }
  | { type: "confirmationOpened" }
  | { type: "restarted" };

export const initialState: BookingState = {
  stage: "service",
  direction: "forward",
  draft: {
    serviceId: null,
    stylistId: null,
    date: null,
    time: null,
    name: "",
    phone: "",
    note: "",
  },
  hold: null,
  payment: "idle",
  showErrors: false,
  notice: null,
};

/** Whether the draft is for the slot we already hold, so its invoice can be reused. */
export function isSlotHeld({ hold, draft }: Pick<BookingState, "hold" | "draft">): boolean {
  return (
    hold !== null &&
    hold.request.serviceId === draft.serviceId &&
    hold.request.stylistId === draft.stylistId &&
    hold.request.date === draft.date &&
    hold.request.time === draft.time
  );
}

export function toRequest(draft: Draft): CreateAppointment | null {
  return createAppointmentSchema.safeParse(draft).data ?? null;
}

export function canContinue({ stage, draft }: BookingState): boolean {
  if (stage === "service") return draft.serviceId !== null;
  if (stage === "stylist") return draft.stylistId !== null;
  if (stage === "time") return draft.date !== null && draft.time !== null;
  return true;
}

function updateDraft(state: BookingState, changes: Partial<Draft>): BookingState {
  const updated: BookingState = { ...state, draft: { ...state.draft, ...changes }, notice: null };
  if (!updated.hold || !isSlotHeld(updated)) return updated;
  // Back on the held slot, whose appointment was made with these details.
  const { name, phone, note = "" } = updated.hold.request;
  return { ...updated, draft: { ...updated.draft, name, phone, note } };
}

function selectService(state: BookingState, serviceId: ServiceId): BookingState {
  const { draft } = state;
  if (draft.serviceId === serviceId) return state;
  const keepStylist =
    draft.stylistId === "any" ||
    getStylistsForService(serviceId).some(({ id }) => id === draft.stylistId);
  return updateDraft(state, {
    serviceId,
    stylistId: keepStylist ? draft.stylistId : null,
    time: null,
  });
}

function open(state: BookingState, serviceId: ServiceId | undefined): BookingState {
  // A payment in progress, or a confirmation not seen yet, comes first.
  if (state.payment !== "idle" || state.stage === "confirmed" || !serviceId) return state;
  return { ...selectService(state, serviceId), stage: "stylist", direction: "forward", notice: null };
}

function close(state: BookingState): BookingState {
  if (state.stage === "confirmed") return initialState;
  if (state.payment === "paid") return { ...state, stage: "confirmed", direction: "forward", payment: "idle" };
  if (state.payment === "late" || state.payment === "cancelled") return abandonHold(state);
  // "creating" carries on, so a hold made while closed is not lost.
  return state.payment === "waiting" ? { ...state, payment: "idle" } : state;
}

function goNext(state: BookingState): BookingState {
  if (state.stage === "confirmed" || !canContinue(state)) return state;
  if (state.stage === "details" && Object.keys(getDetailErrors(state.draft)).length > 0) {
    return { ...state, showErrors: true };
  }
  const next = steps[steps.indexOf(state.stage) + 1];
  return next ? { ...state, stage: next, direction: "forward", notice: null } : state;
}

function goBack(state: BookingState): BookingState {
  if (state.stage === "confirmed") return state;
  const previous = steps[steps.indexOf(state.stage) - 1];
  return previous ? { ...state, stage: previous, direction: "back", notice: null } : state;
}

export function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case "opened":
      return open(state, action.serviceId);
    case "closed":
      return close(state);
    case "serviceSelected":
      return selectService(state, action.serviceId);
    case "stylistSelected":
      return state.draft.stylistId === action.stylistId
        ? state
        : updateDraft(state, { stylistId: action.stylistId, time: null });
    case "dateSelected":
      return state.draft.date === action.date
        ? state
        : updateDraft(state, { date: action.date, time: null });
    case "timeSelected":
      return updateDraft(state, { time: action.time });
    case "timeUnavailable":
      return updateDraft(state, { time: null });
    case "detailEdited":
      return updateDraft(state, { [action.field]: action.value });
    case "next":
      return goNext(state);
    case "back":
      return goBack(state);
    case "paymentRequested":
      return { ...state, notice: null, payment: isSlotHeld(state) ? "waiting" : "creating" };
    case "holdCreated":
      return { ...state, hold: action.hold, payment: "waiting" };
    case "holdFailed":
      return failHold(state, action.failure);
    case "paymentCancelled":
      return { ...state, payment: "idle" };
    case "paymentReceived":
      return state.payment === "waiting" ? { ...state, payment: "paid" } : state;
    case "paymentRejected":
      return state.payment === "waiting" ? { ...state, payment: action.reason } : state;
    case "newTimeRequested":
      return abandonHold(state);
    case "confirmationOpened":
      return { ...state, stage: "confirmed", direction: "forward", payment: "idle" };
    case "restarted":
      return initialState;
  }
}
