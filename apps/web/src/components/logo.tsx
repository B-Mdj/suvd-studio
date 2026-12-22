export function Logo({ name, className }: { name: string; className: string }) {
  return (
    <span className={`flex items-center gap-[9px] font-display font-medium text-wine ${className}`}>
      <span
        aria-hidden
        className="pearl pearl-sheen size-3.5 shadow-[0_0_0_1px_var(--color-brass)]"
      />
      {name}
    </span>
  );
}
