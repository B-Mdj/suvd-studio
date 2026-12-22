import "@fontsource-variable/cormorant";
import "@fontsource-variable/cormorant/wght-italic.css";
import "@fontsource-variable/manrope";
import "@/app/globals.css";
import type { Locale } from "@suvd/shared";
import type { ReactNode } from "react";

/** The html and body shared by each locale's root layout. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale}>
      <body className="bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
