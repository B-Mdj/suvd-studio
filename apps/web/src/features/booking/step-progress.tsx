import type { BookingText } from "@/content/types";
import { fill } from "@/lib/text";
import { steps } from "./booking-state";
import type { Step } from "./booking-state";

const stops = [
  { at: "left-0", pearl: "translate-x-0", line: "scale-x-0" },
  { at: "left-1/4", pearl: "translate-x-1/4", line: "scale-x-25" },
  { at: "left-1/2", pearl: "translate-x-1/2", line: "scale-x-50" },
  { at: "left-3/4", pearl: "translate-x-3/4", line: "scale-x-75" },
  { at: "left-full", pearl: "translate-x-full", line: "scale-x-100" },
] as const;

const glide = "transition-transform duration-700 ease-settle motion-reduce:transition-none";

/** One pearl on a thread, which rolls to each step. `ConfirmedStep` shows it grown. */
export function StepProgress({ current, text }: { current: Step; text: BookingText }) {
  const currentIndex = steps.indexOf(current);
  const stop = stops[currentIndex];
  return (
    <div className="overflow-x-clip px-6 pt-[18px]">
      <div className="relative mx-2 h-4">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-brass/55" />
        <span
          aria-hidden
          className={`absolute inset-x-0 top-1/2 h-px origin-left bg-paper/80 ${glide} ${stop?.line ?? ""}`}
        />
        <ol aria-label={text.stepsLabel}>
          {steps.map((step, index) => {
            const isCurrent = index === currentIndex;
            const suffix = isCurrent ? text.stepCurrent : index < currentIndex ? text.stepDone : "";
            return (
              <li
                key={step}
                aria-current={isCurrent ? "step" : undefined}
                className={`absolute top-1/2 size-1.5 -translate-1/2 rounded-full ${stops[index]?.at ?? ""} ${
                  index < currentIndex ? "bg-paper" : "bg-brass"
                }`}
              >
                <span className="sr-only">
                  {[text.steps[step], suffix].filter(Boolean).join(", ")}
                </span>
              </li>
            );
          })}
        </ol>
        <span aria-hidden className={`absolute inset-0 ${glide} ${stop?.pearl ?? ""}`}>
          <span className="pearl absolute top-0 left-0 size-4 -translate-x-1/2 shadow-[0_0_0_1px_var(--color-brass)]" />
        </span>
      </div>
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
