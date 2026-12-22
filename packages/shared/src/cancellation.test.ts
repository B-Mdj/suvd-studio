import { expect, it } from "vitest";
import { getCancellationOutcome } from "./cancellation";

// The visit is at 14:00 in Ulaanbaatar (06:00 UTC) on 24 December.
it.each([
  ["2026-12-23T05:59:59Z", "REFUND"],
  ["2026-12-23T06:00:00Z", "KEEP"],
  ["2026-12-24T05:59:59Z", "KEEP"],
  ["2026-12-24T06:00:00Z", "STARTED"],
  ["2026-12-25T00:00:00Z", "STARTED"],
])("at %s the outcome is %s", (now, outcome) => {
  expect(getCancellationOutcome("2026-12-24", "14:00", new Date(now))).toBe(outcome);
});

it("uses the salon's date, not the UTC one", () => {
  // Already 00:30 on 24 December in Ulaanbaatar.
  const now = new Date("2026-12-23T16:30:00Z");
  expect(getCancellationOutcome("2026-12-25", "10:00", now)).toBe("REFUND");
  expect(getCancellationOutcome("2026-12-24", "10:00", now)).toBe("KEEP");
});
