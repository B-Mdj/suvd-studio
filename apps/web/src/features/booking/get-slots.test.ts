import { expect, it } from "vitest";
import { getSlots } from "./get-slots";

// Thursday 24 December 2026, 15:10 in Ulaanbaatar.
const now = new Date("2026-12-24T07:10:00Z");
const query = { durationMin: 120, freeTimes: ["16:00"], ownTime: null, now };

it("leaves out past times and marks the rest", () => {
  expect(getSlots({ ...query, date: "2026-12-24" })).toEqual([
    { time: "15:30", available: false },
    { time: "16:00", available: true },
    { time: "16:30", available: false },
    { time: "17:00", available: false },
  ]);
});

it("treats the customer's own held slot as available", () => {
  const slots = getSlots({ ...query, date: "2026-12-25", ownTime: "11:00" });
  expect(slots.find(({ time }) => time === "11:00")?.available).toBe(true);
});

it("has no slots on a closed day", () => {
  expect(getSlots({ ...query, date: "2026-12-28" })).toEqual([]);
});
