import { expect, it } from "vitest";
import { getHoursRows, shortHours } from "./hours-rows";

it("joins consecutive open days and lists the closed day last", () => {
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  expect(getHoursRows(weekdays)).toEqual([
    { days: "Tuesday – Sunday", hours: "10:00 – 19:00" },
    { days: "Monday", hours: null },
  ]);
});

it("shortens whole hours", () => {
  expect(shortHours).toBe("10–19");
});
