/** Stands in for a photo until there is one. */
export function PhotoPlaceholder({ className }: { className: string }) {
  return <div aria-hidden className={`bg-blush ${className}`} />;
}
