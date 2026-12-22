import type { HomeText } from "@/content/types";

const item =
  "inline-flex min-h-11 items-center text-sm transition-colors duration-300 hover:text-wine motion-reduce:transition-none";

export function SiteNav({ text, className }: { text: HomeText["nav"]; className: string }) {
  return (
    <nav aria-label={text.label} className={className}>
      <a href="#services" className={item}>
        {text.services}
      </a>
      <a href="#team" className={item}>
        {text.team}
      </a>
    </nav>
  );
}
