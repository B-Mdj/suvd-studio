import type { LookupAppointment, ManagedAppointment } from "@suvd/shared";
import { useState } from "react";
import type { ManageText } from "@/content/types";
import { cancelAppointment, lookupAppointment } from "@/lib/api";
import type { ApiFailure, ApiResult } from "@/lib/api";

export type ManageFailure = keyof ManageText["failures"];

/** The booking on screen, and the details that were used to find it. */
export interface FoundBooking {
  customer: LookupAppointment;
  appointment: ManagedAppointment;
}

interface ManageBooking {
  found: FoundBooking | null;
  isBusy: boolean;
  failure: ManageFailure | null;
  lookup: (customer: LookupAppointment) => Promise<void>;
  cancel: () => Promise<void>;
  reset: () => void;
}

function toManageFailure(failure: ApiFailure): ManageFailure {
  if (failure.kind === "network" || failure.kind === "rateLimited") return failure.kind;
  if (failure.kind !== "http") return "server";
  if (failure.code === "APPOINTMENT_NOT_FOUND") return "notFound";
  return failure.code === "CANNOT_CANCEL" ? "cannotCancel" : "server";
}

export function useManageBooking(): ManageBooking {
  const [found, setFound] = useState<FoundBooking | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<ManageFailure | null>(null);

  const run = async (
    customer: LookupAppointment,
    send: (customer: LookupAppointment) => Promise<ApiResult<ManagedAppointment>>,
  ): Promise<void> => {
    if (isBusy) return;
    setIsBusy(true);
    setFailure(null);
    const result = await send(customer);
    setIsBusy(false);
    if (result.ok) setFound({ customer, appointment: result.data });
    else setFailure(toManageFailure(result.failure));
  };

  return {
    found,
    isBusy,
    failure,
    lookup: (customer) => run(customer, lookupAppointment),
    cancel: async () => {
      if (found) await run(found.customer, cancelAppointment);
    },
    reset: () => {
      setFound(null);
      setFailure(null);
    },
  };
}
