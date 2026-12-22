import type { Emphasised } from "@/content/types";
import { Emphasis } from "./emphasis";

export function SectionHeading({ id, text }: { id: string; text: Emphasised }) {
  return (
    <h2
      id={id}
      className="font-display text-[36px] leading-[1.1] font-light text-wine desk:text-[52px] desk:leading-[1.05]"
    >
      <Emphasis text={text} />
    </h2>
  );
}
