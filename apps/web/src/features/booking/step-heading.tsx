import { useEffect, useRef } from "react";
import { Emphasis } from "@/components/emphasis";
import type { Emphasised } from "@/content/types";

/** Takes focus when its step appears, so screen readers announce the change. */
export function StepHeading({ text, className }: { text: Emphasised; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <h2
      ref={ref}
      tabIndex={-1}
      className={`font-display font-light outline-none ${className ?? "text-[32px] leading-[1.1]"}`}
    >
      <Emphasis text={text} />
    </h2>
  );
}
