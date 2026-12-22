import type { BookingText } from "@/content/types";

export function PanelHeader({ text, onClose }: { text: BookingText; onClose: () => void }) {
  return (
    <div className="flex min-h-[66px] items-center justify-between pt-3.5 pr-4 pl-6">
      <p className="flex items-center gap-2.5 font-display text-xl tracking-[0.01em]">
        <span aria-hidden className="pearl size-2.5 shadow-[0_0_0_1px_rgb(176_141_87/0.7)]" />
        {text.title}
      </p>
      <button
        type="button"
        aria-label={text.close}
        onClick={onClose}
        className="flex size-11 items-center justify-center rounded-full"
      >
        <svg
          aria-hidden
          viewBox="0 0 18 18"
          stroke="currentColor"
          strokeWidth="1.2"
          className="size-[18px]"
        >
          <path d="M4 4l10 10M14 4L4 14" />
        </svg>
      </button>
    </div>
  );
}
