import type { HomeText } from "@/content/types";
import { grid, wrap } from "./layout-classes";

export function QuoteSection({ text }: { text: HomeText["quote"] }) {
  return (
    <figure className={`${wrap} ${grid} pt-28 desk:pt-[180px]`}>
      <blockquote className="hang-quote pl-3 font-display text-[29px] leading-[1.25] text-balance desk:col-span-8 desk:col-start-4 desk:pl-0 desk:text-[44px] desk:leading-[1.18]">
        {text.text}
      </blockquote>
      <figcaption className="mt-5 pl-3 text-[13px] text-muted desk:col-span-8 desk:col-start-4 desk:mt-7 desk:pl-0">
        {text.source}
      </figcaption>
    </figure>
  );
}
