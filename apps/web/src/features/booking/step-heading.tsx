import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

interface StepHeadingProps {
  children: ReactNode;
  className?: string;
}

/** Takes focus when its step appears, so screen readers announce the change. */
export function StepHeading({ children, className }: StepHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <h2
      ref={ref}
      tabIndex={-1}
      className={`font-display font-light text-balance outline-none ${className ?? "text-[32px] leading-[1.1]"}`}
    >
      {children}
    </h2>
  );
}
