import { describe, expect, it } from "vitest";
import { bookingReducer, canContinue, initialState, isSlotHeld, toRequest } from "./booking-state";
import type { BookingAction, BookingState, Hold } from "./booking-state";

function run(actions: readonly BookingAction[], from: BookingState = initialState): BookingState {
  return actions.reduce(bookingReducer, from);
}

const toDeposit: BookingAction[] = [
  { type: "opened", serviceId: "womens-cut" },
  { type: "stylistSelected", stylistId: "nomin" },
  { type: "next" },
  { type: "dateSelected", date: "2026-12-24" },
  { type: "timeSelected", time: "14:00" },
  { type: "next" },
  { type: "detailEdited", field: "name", value: "Сараа" },
  { type: "detailEdited", field: "phone", value: "9911 2233" },
  { type: "next" },
];

const hold: Hold = {
  request: {
    serviceId: "womens-cut",
    stylistId: "nomin",
    date: "2026-12-24",
    time: "14:00",
    name: "Сараа",
    phone: "+97699112233",
  },
  appointment: {
    reference: "SV-7K2MQX",
    invoiceId: "demo_1_SV-7K2MQX",
    qrText: "demo",
    deposit: 9_000,
    balance: 36_000,
    stylistId: "nomin",
    mode: "MOCK",
  },
};

const waiting = run([
  ...toDeposit,
  { type: "paymentRequested" },
  { type: "holdCreated", hold },
]);

describe("choosing a slot", () => {
  it("opens on the stylist step when a service is given", () => {
    const state = run([{ type: "opened", serviceId: "manicure" }]);
    expect(state.stage).toBe("stylist");
    expect(state.draft.serviceId).toBe("manicure");
  });

  it("does not advance without a selection", () => {
    expect(run([{ type: "next" }]).stage).toBe("service");
  });

  it("clears the time, and a stylist who cannot do the new service", () => {
    const { draft } = run([...toDeposit, { type: "serviceSelected", serviceId: "mens-cut" }]);
    expect(draft).toMatchObject({ stylistId: null, date: "2026-12-24", time: null });
  });

  it("keeps a stylist who can do the new service", () => {
    const { draft } = run([...toDeposit, { type: "serviceSelected", serviceId: "colour" }]);
    expect(draft).toMatchObject({ stylistId: "nomin", time: null });
  });
});

it("records which way each step change went", () => {
  const forward = run(toDeposit);
  expect(forward.direction).toBe("forward");
  expect(run([{ type: "back" }], forward).direction).toBe("back");
  expect(run([{ type: "back" }, { type: "next" }], forward).direction).toBe("forward");
  const failed = { type: "holdFailed", failure: { kind: "slotTaken" } } as const;
  expect(run([{ type: "paymentRequested" }, failed], forward).direction).toBe("back");
});

describe("details", () => {
  it("shows errors instead of advancing", () => {
    const state = run([...toDeposit, { type: "back" }]);
    const invalid = run(
      [{ type: "detailEdited", field: "phone", value: "9911 22" }, { type: "next" }],
      state,
    );
    expect(invalid).toMatchObject({ stage: "details", showErrors: true });
  });

  it("builds a normalised request", () => {
    expect(toRequest(run(toDeposit).draft)).toMatchObject({ phone: "+97699112233", time: "14:00" });
  });
});

describe("payment", () => {
  it("reuses the held slot after cancelling, instead of booking again", () => {
    const cancelled = run([{ type: "paymentCancelled" }], waiting);
    expect(cancelled).toMatchObject({ stage: "deposit", payment: "idle" });
    expect(run([{ type: "paymentRequested" }], cancelled).payment).toBe("waiting");
  });

  it("books again once the slot changes", () => {
    const moved = run(
      [{ type: "paymentCancelled" }, { type: "timeSelected", time: "16:00" }],
      waiting,
    );
    expect(isSlotHeld(moved)).toBe(false);
    expect(run([{ type: "paymentRequested" }], moved).payment).toBe("creating");
  });

  it("returns to the time step when the slot is taken", () => {
    const state = run([
      ...toDeposit,
      { type: "paymentRequested" },
      { type: "holdFailed", failure: { kind: "slotTaken" } },
    ]);
    expect(state).toMatchObject({ stage: "time", payment: "idle", notice: "slotTaken" });
    expect(state.draft.time).toBeNull();
  });

  it("stays on the deposit step after a network failure", () => {
    const state = run([
      ...toDeposit,
      { type: "paymentRequested" },
      { type: "holdFailed", failure: { kind: "network" } },
    ]);
    expect(state).toMatchObject({ stage: "deposit", payment: "idle", notice: "network" });
  });

  it("ignores a late payment result after cancelling", () => {
    const state = run([{ type: "paymentCancelled" }, { type: "paymentReceived" }], waiting);
    expect(state.payment).toBe("idle");
  });
});

describe("a payment that did not lead to a booking", () => {
  const late = run([{ type: "paymentRejected", reason: "late" }], waiting);

  it.each(["newTimeRequested", "closed"] as const)("lets go of the hold on %s", (type) => {
    const state = run([{ type }], late);
    expect(state).toMatchObject({ stage: "time", payment: "idle", hold: null });
    expect(state.draft).toMatchObject({ serviceId: "womens-cut", name: "Сараа", time: null });
  });

  it("makes a new booking even if the same time is chosen again", () => {
    const state = run(
      [
        { type: "newTimeRequested" },
        { type: "timeSelected", time: "14:00" },
        { type: "paymentRequested" },
      ],
      late,
    );
    expect(state.payment).toBe("creating");
  });
});

it("explains a rate-limited booking", () => {
  const failure = { kind: "rateLimited" } as const;
  const state = run([...toDeposit, { type: "paymentRequested" }, { type: "holdFailed", failure }]);
  expect(state).toMatchObject({ stage: "deposit", payment: "idle", notice: "rateLimited" });
});

describe("a held slot", () => {
  it("restores the held details when its time is chosen again", () => {
    const state = run(
      [
        { type: "paymentCancelled" },
        { type: "timeSelected", time: "16:00" },
        { type: "detailEdited", field: "name", value: "Болд" },
        { type: "timeSelected", time: "14:00" },
      ],
      waiting,
    );
    expect(state.draft).toMatchObject({ name: "Сараа", phone: "+97699112233" });
  });
});

it("cannot continue with a time that is no longer available", () => {
  const state = run([...toDeposit, { type: "back" }, { type: "back" }, { type: "timeUnavailable" }]);
  expect(state.stage).toBe("time");
  expect(canContinue(state)).toBe(false);
});

describe("closing", () => {
  it("finishes a booking request that was in flight", () => {
    const state = run([
      ...toDeposit,
      { type: "paymentRequested" },
      { type: "closed" },
      { type: "holdCreated", hold },
      { type: "opened", serviceId: "colour" },
    ]);
    expect(state).toMatchObject({ stage: "deposit", payment: "waiting", hold });
    expect(state.draft.serviceId).toBe("womens-cut");
  });

  it("stops waiting for payment but keeps the hold", () => {
    expect(run([{ type: "closed" }], waiting)).toMatchObject({ payment: "idle", hold });
  });

  it("keeps the draft and shows an unseen confirmation on reopening", () => {
    const state = run(
      [{ type: "paymentReceived" }, { type: "closed" }, { type: "opened", serviceId: "colour" }],
      waiting,
    );
    expect(state).toMatchObject({ stage: "confirmed", hold });
  });

  it("starts over after the confirmation is closed", () => {
    const state = run(
      [{ type: "paymentReceived" }, { type: "confirmationOpened" }, { type: "closed" }],
      waiting,
    );
    expect(state).toBe(initialState);
  });
});
