import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

interface DialogShellProps {
  label: string;
  onClose: () => void;
  /** Escape was pressed. Return false to keep the dialog open. */
  onEscape: () => boolean;
  children: ReactNode;
}

/** Full screen on phones, a right-hand drawer on desktop. Open for as long as it is mounted. */
export function DialogShell({ label, onClose, onEscape, children }: DialogShellProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        if (!onEscape()) event.preventDefault();
      }}
      onClose={(event) => {
        // Strict Mode closes and reopens the dialog before this event arrives.
        if (!event.currentTarget.open) onClose();
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // Not for a drag that started inside, such as selecting text.
        if (pressedBackdrop.current && event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-wine text-paper transition-[translate] duration-600 ease-settle backdrop:bg-[rgba(34,20,24,0.38)] backdrop:transition-opacity backdrop:duration-600 motion-reduce:transition-none motion-reduce:backdrop:transition-none desk:w-[480px] desk:shadow-[-24px_0_60px_rgba(30,8,14,0.18)] starting:translate-x-full starting:backdrop:opacity-0"
    >
      {children}
    </dialog>
  );
}
