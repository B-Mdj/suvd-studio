"use client";

import type { Locale } from "@suvd/shared";
import { useMemo, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import type { BookingText, CommonText } from "@/content/types";
import { BookingContext } from "./booking-context";
import type { BookingControls } from "./booking-context";
import type { BookingSessionProps, OpenRequest } from "./booking-session";

interface BookingProviderProps {
  locale: Locale;
  text: BookingText;
  common: CommonText;
  children: ReactNode;
}

/** Kept out of the first load: the panel, its state and zod. */
const loadSession = () => import("./booking-session");

export function BookingProvider({ children, ...content }: BookingProviderProps) {
  const [Session, setSession] = useState<ComponentType<BookingSessionProps> | null>(null);
  const [request, setRequest] = useState<OpenRequest | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const controls = useMemo<BookingControls>(() => {
    const load = async (): Promise<void> => {
      const { BookingSession } = await loadSession();
      setSession(() => BookingSession);
    };
    return {
      open: (serviceId) => {
        setHasFailed(false);
        setRequest({ serviceId });
        load().catch(() => {
          setRequest(null);
          setHasFailed(true);
        });
      },
      preload: () => {
        // Opening tries again, and reports it if that fails too.
        load().catch(() => undefined);
      },
    };
  }, []);

  return (
    <BookingContext value={controls}>
      {children}
      {Session && <Session request={request} onClose={() => setRequest(null)} {...content} />}
      <div
        role="alert"
        className="fixed inset-x-0 bottom-0 z-20 bg-wine text-sm text-paper not-empty:px-6 not-empty:py-4"
      >
        {hasFailed && content.text.notices.network}
      </div>
    </BookingContext>
  );
}
