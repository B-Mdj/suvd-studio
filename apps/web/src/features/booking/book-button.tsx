"use client";

import type { ServiceId } from "@suvd/shared";
import type { ReactNode } from "react";
import { useBookingControls } from "./booking-context";

interface BookButtonProps {
  className: string;
  children: ReactNode;
  /** Preselects this service. */
  serviceId?: ServiceId;
  /** Accessible name, when the visible text is ambiguous on its own. */
  label?: string;
}

export function BookButton({ className, children, serviceId, label }: BookButtonProps) {
  const { open, preload } = useBookingControls();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={label}
      onPointerEnter={preload}
      onFocus={preload}
      onClick={() => open(serviceId)}
      className={className}
    >
      {children}
    </button>
  );
}
