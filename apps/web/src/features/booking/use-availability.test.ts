// @vitest-environment happy-dom
import type { AvailabilityQuery, AvailabilityResponse } from "@suvd/shared";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAvailability } from "@/lib/api";
import type { ApiResult } from "@/lib/api";
import { useAvailability } from "./use-availability";

vi.mock("@/lib/api");
const load = vi.mocked(getAvailability);

const thursday: AvailabilityQuery = {
  serviceId: "womens-cut",
  stylistId: "any",
  date: "2026-12-24",
};
const friday: AvailabilityQuery = { ...thursday, date: "2026-12-25" };
const ready = (date: string, times: string[]): ApiResult<AvailabilityResponse> => ({
  ok: true,
  data: { date, times },
});

beforeEach(() => {
  load.mockReset();
});
afterEach(cleanup);

function start(query: AvailabilityQuery | null) {
  return renderHook((props) => useAvailability(props.query), { initialProps: { query } });
}

describe("useAvailability", () => {
  it("is idle until there is a query", () => {
    const { result } = start(null);
    expect(result.current.availability).toEqual({ status: "idle" });
    expect(load).not.toHaveBeenCalled();
  });

  it("loads once, even if the query object is recreated", async () => {
    load.mockResolvedValue(ready(thursday.date, ["10:00"]));
    const { result, rerender } = start(thursday);
    expect(result.current.availability).toEqual({ status: "loading" });
    await waitFor(() =>
      expect(result.current.availability).toEqual({ status: "ready", times: ["10:00"] }),
    );
    rerender({ query: { ...thursday } });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("aborts the old request and ignores its late answer", async () => {
    let answerThursday: (result: ApiResult<AvailabilityResponse>) => void = () => undefined;
    load
      .mockReturnValueOnce(new Promise((resolve) => (answerThursday = resolve)))
      .mockResolvedValueOnce(ready(friday.date, ["12:00"]));
    const { result, rerender } = start(thursday);
    rerender({ query: friday });
    expect(load.mock.calls[0]?.[1]?.aborted).toBe(true);
    const fridayTimes = { status: "ready", times: ["12:00"] };
    await waitFor(() => expect(result.current.availability).toEqual(fridayTimes));
    await act(async () => {
      answerThursday(ready(thursday.date, ["10:00"]));
      await Promise.resolve();
    });
    expect(result.current.availability).toEqual(fridayTimes);
  });

  it("never shows the previous day's times while the next day loads", async () => {
    load.mockResolvedValueOnce(ready(thursday.date, ["10:00"]));
    load.mockReturnValueOnce(new Promise(() => undefined));
    const { result, rerender } = start(thursday);
    await waitFor(() => expect(result.current.availability.status).toBe("ready"));
    rerender({ query: friday });
    expect(result.current.availability).toEqual({ status: "loading" });
  });

  it("can retry after a failure", async () => {
    load
      .mockResolvedValueOnce({ ok: false, failure: { kind: "network" } })
      .mockResolvedValueOnce(ready(thursday.date, []));
    const { result } = start(thursday);
    await waitFor(() => expect(result.current.availability).toEqual({ status: "failed" }));
    act(() => result.current.retry());
    expect(result.current.availability).toEqual({ status: "loading" });
    await waitFor(() => expect(result.current.availability.status).toBe("ready"));
  });
});
