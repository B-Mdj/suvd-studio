import type { Localized } from "./types";

/** Fictional contact details. */
export const salon = {
  address: {
    mn: ["Хан-Уул дүүрэг, 11-р хороо,", "Зайсангийн гудамж 24, 2 давхар"],
    en: ["Khan-Uul District, 11th khoroo,", "24 Zaisan Street, 2nd floor"],
  },
  phone: { e164: "+97670000000", display: "7000 0000" },
  name: { mn: "Сувд студи", en: "Suvd Studio" } satisfies Localized,
} as const;
