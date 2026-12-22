import Image from "next/image";
import salonInterior from "@/assets/salon-interior.webp";
import salonInteriorSmall from "@/assets/salon-interior-small.webp";
import type { HomeText } from "@/content/types";
import { BookButton } from "@/features/booking/book-button";
import { HeroHeading } from "./hero-heading";
import { grid, primaryButton, wrap } from "./layout-classes";

export function Hero({ text }: { text: HomeText }) {
  const { hero } = text;
  return (
    <section aria-labelledby="hero-heading" className="overflow-x-clip pt-8 desk:pt-0">
      <div className={`${wrap} ${grid} desk:items-end`}>
        <div className="flex flex-col items-start desk:col-span-7 desk:pb-16">
          <HeroHeading id="hero-heading" heading={hero.heading} />
          <p className="mt-6 max-w-[330px] text-[15px] leading-[1.7] text-pretty desk:mt-10 desk:max-w-[400px] desk:text-[17px]">
            {hero.body}
          </p>
          <BookButton
            className={`${primaryButton} mt-7 min-h-[50px] px-6 text-[15px] desk:mt-9 desk:min-h-[54px] desk:px-[30px]`}
          >
            {text.bookLong}
          </BookButton>
        </div>
        <figure className="mt-12 ml-14 desk:col-span-5 desk:col-start-8 desk:mt-0 desk:ml-0">
          <div className="bleed-right overflow-clip bg-blush">
            {/* Not `preload`, which would fetch the large file on phones too. */}
            <picture>
              <source media="(width < 56.25rem)" srcSet={salonInteriorSmall.src} />
              <Image
                src={salonInterior}
                alt={hero.photo}
                loading="eager"
                fetchPriority="high"
                unoptimized
                className="photo-settle aspect-4/5 w-full object-cover desk:aspect-auto desk:h-[clamp(520px,80dvh,800px)]"
              />
            </picture>
          </div>
          <figcaption className="mt-3 max-w-[230px] text-xs leading-[1.6] text-muted desk:text-[13px]">
            {hero.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
