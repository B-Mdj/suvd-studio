interface SectionHeadingProps {
  id: string;
  children: string;
  className: string;
}

export function SectionHeading({ id, children, className }: SectionHeadingProps) {
  return (
    <h2 id={id} className={`font-display font-light text-balance text-wine ${className}`}>
      {children}
    </h2>
  );
}
