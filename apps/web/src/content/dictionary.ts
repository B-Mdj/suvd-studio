import type { Locale } from "@suvd/shared";

interface Dictionary {
  meta: { title: string; description: string };
  placeholder: { heading: string; body: string };
}

/** All UI text. Service and stylist text lives in @suvd/shared. */
export const dictionary: Readonly<Record<Locale, Dictionary>> = {
  mn: {
    meta: {
      title: "Сувд студи",
      description: "Хан-Уул дүүрэг дэх гоо сайхны салон. Зохиомол бизнесийн демо сайт.",
    },
    placeholder: { heading: "Сувд студи", body: "Тун удахгүй." },
  },
  en: {
    meta: {
      title: "Suvd Studio",
      description: "A beauty salon in Khan-Uul District. Demo site for a fictional business.",
    },
    placeholder: { heading: "Suvd Studio", body: "Coming soon." },
  },
};
