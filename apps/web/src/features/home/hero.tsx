import Image from "next/image";
import salonInterior from "@/assets/salon-interior.webp";
import { Emphasis } from "@/components/emphasis";
import type { HomeText } from "@/content/types";
import { BookButton } from "@/features/booking/book-button";
import { grid, primaryButton, wrap } from "./layout-classes";

export function Hero({ text }: { text: HomeText }) {
  const { hero } = text;
  return (
    <section
      aria-labelledby="hero-heading"
      className={`${wrap} ${grid} pt-14 desk:items-end desk:pt-[120px] desk:pb-[136px]`}
    >
      <div className="flex flex-col items-start desk:col-span-5 desk:pb-10">
        <p className="mb-[22px] text-[13px] text-muted desk:mb-8 desk:text-sm">{hero.eyebrow}</p>
        <h1
          id="hero-heading"
          className="font-display text-[44px] leading-[1.06] font-light tracking-[-0.005em] text-wine desk:text-[clamp(44px,5.4vw,76px)] desk:leading-[1.02] desk:tracking-[-0.01em]"
        >
          <Emphasis text={hero.heading} />
        </h1>
        <p className="mt-[22px] max-w-[300px] text-[15px] leading-[1.7] desk:mt-8 desk:max-w-[380px] desk:text-base desk:leading-[1.75]">
          {hero.body}
        </p>
        <BookButton
          className={`${primaryButton} mt-[30px] min-h-[50px] px-6 text-[15px] desk:mt-10 desk:min-h-[54px] desk:px-[30px]`}
        >
          {text.bookLong}
        </BookButton>
      </div>
      <figure className="mt-14 -mr-6 ml-6 desk:col-span-6 desk:col-start-7 desk:m-0">
        <Image
          src={salonInterior}
          alt={hero.photo}
          preload
          unoptimized
          className="aspect-4/5 w-full bg-blush object-cover"
        />
        <figcaption className="mt-2.5 pr-6 text-xs text-muted desk:mt-3 desk:pr-0 desk:text-right desk:text-[13px]">
          {hero.caption}
        </figcaption>
      </figure>
    </section>
  );
}
