import { describe, expect, it } from "vitest";
import { getDateIssue, getSalonClock, isPastTime } from "./hours";
import { getStartTimes, getStylistSlots, isDemoBusy, overlaps } from "./slots";
import { stylistIds } from "./team";

const TUESDAY = "2026-12-22";
const SUNDAY = "2026-12-27";
const MONDAY = "2026-12-28";

describe("getStartTimes", () => {
  it("runs from opening to the last start that still fits", () => {
    const times = getStartTimes(TUESDAY, 60);
    expect(times[0]).toBe("10:00");
    expect(times.at(-1)).toBe("18:00");
    expect(times).toHaveLength(17);
  });

  it("drops starts that would run past closing", () => {
    expect(getStartTimes(TUESDAY, 120).at(-1)).toBe("17:00");
    expect(getStartTimes(TUESDAY, 75).at(-1)).toBe("17:30");
    expect(getStartTimes(TUESDAY, 75, 15).at(-1)).toBe("17:45");
  });

  it("opens on Sunday and closes on Monday", () => {
    expect(getStartTimes(SUNDAY, 30)).not.toHaveLength(0);
    expect(getStartTimes(MONDAY, 30)).toEqual([]);
  });

  it("returns nothing when the service is longer than the day", () => {
    expect(getStartTimes(TUESDAY, 541)).toEqual([]);
  });
});

describe("overlaps", () => {
  const booked = { startTime: "12:00", durationMin: 60 };

  it.each([
    ["11:00", 60, false],
    ["11:00", 75, true],
    ["12:15", 30, true],
    ["11:30", 120, true],
    ["13:00", 30, false],
  ])("%s for %i min -> %s", (startTime, durationMin, expected) => {
    expect(overlaps({ startTime, durationMin }, booked)).toBe(expected);
  });
});

describe("demo busy slots", () => {
  it("is deterministic and reflected in stylist slots", () => {
    const query = { date: TUESDAY, stylistId: "nomin", durationMin: 60 } as const;
    expect(getStylistSlots(query)).toEqual(getStylistSlots(query));
    for (const slot of getStylistSlots(query)) {
      expect(slot.available).toBe(!isDemoBusy(TUESDAY, "nomin", slot.time));
    }
  });

  it("marks some, but not most, slots across a month", () => {
    const results = Array.from({ length: 31 }, (_, i) => {
      const date = `2027-01-${String(i + 1).padStart(2, "0")}`;
      return stylistIds.flatMap((id) =>
        getStartTimes(date, 30).map((time) => isDemoBusy(date, id, time)),
      );
    }).flat();
    const ratio = results.filter(Boolean).length / results.length;
    expect(ratio).toBeGreaterThan(0.18);
    expect(ratio).toBeLessThan(0.32);
  });
});

describe("Ulaanbaatar clock", () => {
  // 02:30 on Tuesday the 22nd in UB, still Monday the 21st in UTC.
  const lateUtc = new Date("2026-12-21T18:30:00Z");

  it("uses UTC+8 for today", () => {
    expect(getSalonClock(lateUtc)).toEqual({ date: TUESDAY, time: "02:30" });
    expect(getDateIssue("2026-12-21", lateUtc)).toBe("pastDate");
    expect(getDateIssue(TUESDAY, lateUtc)).toBeNull();
    expect(getDateIssue(MONDAY, lateUtc)).toBe("closedDay");
  });

  it("treats the current minute as past", () => {
    const noon = new Date("2026-12-22T04:00:00Z");
    expect(isPastTime(TUESDAY, "12:00", noon)).toBe(true);
    expect(isPastTime(TUESDAY, "12:30", noon)).toBe(false);
    expect(isPastTime("2026-12-23", "10:00", noon)).toBe(false);
  });
});
