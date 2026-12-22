/** Shows whether the option button around it, a `group`, is pressed. */
export function SelectMark() {
  return (
    <span
      aria-hidden
      className="flex size-4 flex-none items-center justify-center rounded-full border border-paper/50 group-aria-pressed:border-brass-selected"
    >
      <span className="size-2 scale-0 rounded-full bg-brass-selected transition-transform duration-400 ease-settle group-aria-pressed:scale-100 motion-reduce:transition-none" />
    </span>
  );
}
