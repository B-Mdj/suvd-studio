/** The dots between a name and its price, as on a printed menu. Goes in a baseline-aligned flex row. */
export function Leader({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`h-0 min-w-4 flex-1 border-b-2 border-dotted border-brass/70 ${className}`}
    />
  );
}
