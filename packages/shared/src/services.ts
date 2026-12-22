import type { Localized } from "./types";

export const serviceIds = [
  "womens-cut",
  "mens-cut",
  "colour",
  "blow-dry",
  "manicure",
  "gel-polish",
  "brow-shaping",
  "lash-lift",
] as const;

export type ServiceId = (typeof serviceIds)[number];

export type ServiceCategory = "hair" | "nails" | "brows-lashes";

export interface Service {
  id: ServiceId;
  category: ServiceCategory;
  name: Localized;
  description: Localized;
  /** Whole tugrik. */
  price: number;
  /** True when `price` is a starting price ("from ₮120,000"). */
  priceFrom: boolean;
  durationMin: number;
}

const catalogue: Record<ServiceId, Omit<Service, "id">> = {
  "womens-cut": {
    category: "hair",
    name: { mn: "Эмэгтэй үс засалт", en: "Women's cut" },
    description: {
      mn: "Зөвлөгөө, угаалга, засалт, хэлбэржүүлэлт.",
      en: "Consultation, wash, cut and finish.",
    },
    price: 45_000,
    priceFrom: false,
    durationMin: 60,
  },
  "mens-cut": {
    category: "hair",
    name: { mn: "Эрэгтэй үс засалт", en: "Men's cut" },
    description: {
      mn: "Хайч эсвэл машинаар засаж, хэлбэржүүлнэ.",
      en: "Scissor or clipper cut, styled to finish.",
    },
    price: 25_000,
    priceFrom: false,
    durationMin: 30,
  },
  colour: {
    category: "hair",
    name: { mn: "Үс будалт", en: "Colour" },
    description: {
      mn: "Үсний урт, өтгөнөөс хамаарч үнэ өөрчлөгдөнө.",
      en: "Final price depends on hair length and thickness.",
    },
    price: 120_000,
    priceFrom: true,
    durationMin: 120,
  },
  "blow-dry": {
    category: "hair",
    name: { mn: "Үс хатааж хэлбэржүүлэх", en: "Blow-dry" },
    description: {
      mn: "Угааж, хатааж, хэлбэржүүлнэ.",
      en: "Wash, blow-dry and styling.",
    },
    price: 30_000,
    priceFrom: false,
    durationMin: 45,
  },
  manicure: {
    category: "nails",
    name: { mn: "Маникюр", en: "Manicure" },
    description: {
      mn: "Хумс, арьсны арчилгаа, энгийн будалт.",
      en: "Nail shaping, cuticle care and classic polish.",
    },
    price: 35_000,
    priceFrom: false,
    durationMin: 60,
  },
  "gel-polish": {
    category: "nails",
    name: { mn: "Гель будалт", en: "Gel polish" },
    description: {
      mn: "Хумсны бэлтгэл, удаан эдэлгээтэй гель будалт.",
      en: "Nail prep and long-wearing gel colour.",
    },
    price: 45_000,
    priceFrom: false,
    durationMin: 75,
  },
  "brow-shaping": {
    category: "brows-lashes",
    name: { mn: "Хөмсөг засалт", en: "Brow shaping" },
    description: {
      mn: "Нүүрний хэлбэрт тохируулж хөмсөг засна.",
      en: "Brows shaped to suit your face.",
    },
    price: 20_000,
    priceFrom: false,
    durationMin: 30,
  },
  "lash-lift": {
    category: "brows-lashes",
    name: { mn: "Сормуус өргөлт", en: "Lash lift" },
    description: {
      mn: "Өөрийн сормуусыг өргөж, нугалаа оруулна.",
      en: "A lift and curl for your natural lashes.",
    },
    price: 60_000,
    priceFrom: false,
    durationMin: 60,
  },
};

export const services: readonly Service[] = serviceIds.map((id) => ({
  id,
  ...catalogue[id],
}));

export function getService(id: ServiceId): Service {
  return { id, ...catalogue[id] };
}
