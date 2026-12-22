import type { HomeText } from "@/content/types";

interface HeroHeadingProps {
  id: string;
  heading: HomeText["hero"]["heading"];
}

const delays = ["", "[animation-delay:90ms]", "[animation-delay:180ms]"];

/** Each line rises out of its own mask, whose padding leaves room for descenders. */
export function HeroHeading({ id, heading }: HeroHeadingProps) {
  const lines = [...heading.lines, heading.em];
  return (
    <h1
      id={id}
      className="font-display text-[clamp(38px,13.7vw,96px)] leading-[0.98] font-light tracking-[-0.02em] whitespace-nowrap text-wine desk:text-[clamp(56px,6.7vw,98px)] desk:leading-[0.94]"
    >
      {lines.map((line, index) => (
        <span
          key={line}
          className="-mt-[0.08em] -mb-[0.24em] block overflow-clip pt-[0.08em] pb-[0.24em]"
        >
          <span className={`rise-line block ${delays[index] ?? ""}`}>
            {index === lines.length - 1 ? <em>{line}</em> : `${line} `}
          </span>
        </span>
      ))}
    </h1>
  );
}
