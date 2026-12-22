import type { BookingText } from "@/content/types";
import { fill } from "@/lib/text";
import { steps } from "./booking-state";
import type { Step } from "./booking-state";

const dotStyles = {
  done: "pearl size-2",
  current:
    "pearl size-3 shadow-[0_0_0_1px_var(--color-brass),0_0_0_5px_rgb(176_141_87/0.22)]",
  upcoming: "size-2 rounded-full border border-paper/50",
} as const;

export function StepProgress({ current, text }: { current: Step; text: BookingText }) {
  const currentIndex = steps.indexOf(current);
  return (
    <div className="px-6 pt-[18px]">
      <ol aria-label={text.stepsLabel} className="flex items-center">
        {steps.map((step, index) => {
          const status =
            index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
          const suffix = { done: text.stepDone, current: text.stepCurrent, upcoming: "" }[status];
          return (
            <li
              key={step}
              aria-current={status === "current" ? "step" : undefined}
              className="flex items-center not-last:flex-1"
            >
              <span className="sr-only">
                {[text.steps[step], suffix].filter(Boolean).join(", ")}
              </span>
              <span aria-hidden className={`flex-none ${dotStyles[status]}`} />
              {index < steps.length - 1 && (
                <span
                  aria-hidden
                  className={`mx-1.5 h-px flex-1 ${status === "done" ? "bg-paper/70" : "bg-brass/55"}`}
                />
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs leading-[1.65] tracking-[0.02em] text-paper/78">
        {fill(text.stepCount, {
          current: currentIndex + 1,
          total: steps.length,
          name: text.steps[current],
        })}
      </p>
    </div>
  );
}
