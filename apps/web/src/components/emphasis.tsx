import type { Emphasised } from "@/content/types";

export function Emphasis({ text }: { text: Emphasised }) {
  return (
    <>
      {text.before}
      <em>{text.em}</em>
      {text.after}
    </>
  );
}
