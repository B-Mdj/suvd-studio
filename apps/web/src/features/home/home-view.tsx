import type { Locale } from "@suvd/shared";
import { dictionary } from "@/content/dictionary";
import { BookingProvider } from "@/features/booking/booking-provider";
import { Hero } from "./hero";
import { QuoteSection } from "./quote-section";
import { ServicesSection } from "./services-section";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { TeamSection } from "./team-section";
import { VisitSection } from "./visit-section";

export function HomeView({ locale }: { locale: Locale }) {
  const { common, home, booking } = dictionary[locale];
  return (
    <BookingProvider locale={locale} text={booking} common={common}>
      <SiteHeader locale={locale} text={home} />
      <main>
        <Hero text={home} />
        <ServicesSection locale={locale} text={home.services} common={common} />
        <TeamSection locale={locale} text={home.team} />
        <QuoteSection text={home.quote} />
        <VisitSection locale={locale} text={home.visit} common={common} />
      </main>
      <SiteFooter locale={locale} text={home.footer} />
    </BookingProvider>
  );
}
