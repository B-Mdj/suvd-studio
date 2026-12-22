import type { AvailabilityQuery } from "@suvd/shared";
import { useEffect, useState } from "react";
import { getAvailability } from "@/lib/api";

export type Availability =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; times: readonly string[] };

/** Free start times for `query`, refetched whenever it changes. */
export function useAvailability(query: AvailabilityQuery | null): {
  availability: Availability;
  retry: () => void;
} {
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; availability: Availability } | null>(null);
  const { serviceId, stylistId, date } = query ?? {};
  const key = [serviceId, stylistId, date, attempt].join("|");

  useEffect(() => {
    if (!serviceId || !stylistId || !date) return;
    const controller = new AbortController();
    void getAvailability({ serviceId, stylistId, date }, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setLoaded({
        key,
        availability: result.ok
          ? { status: "ready", times: result.data.times }
          : { status: "failed" },
      });
    });
    return () => controller.abort();
  }, [serviceId, stylistId, date, key]);

  const pending: Availability = { status: query ? "loading" : "idle" };
  return {
    availability: loaded?.key === key ? loaded.availability : pending,
    retry: () => setAttempt((count) => count + 1),
  };
}
