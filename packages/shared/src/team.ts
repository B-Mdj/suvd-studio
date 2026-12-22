import type { ServiceId } from "./services";
import type { Localized } from "./types";

export const stylistIds = ["nomin", "temuulen", "sarnai"] as const;

export type StylistId = (typeof stylistIds)[number];

/** Fictional people. */
export interface Stylist {
  id: StylistId;
  name: Localized;
  role: Localized;
  bio: Localized;
  serviceIds: readonly ServiceId[];
}

export const team: readonly Stylist[] = [
  {
    id: "nomin",
    name: { mn: "Номин-Эрдэнэ", en: "Nomin-Erdene" },
    role: { mn: "Ахлах үсчин, будагч", en: "Senior stylist & colourist" },
    bio: {
      mn: "Үс будалт, өнгө сэргээлтэд гарамгай. 12 жилийн туршлагатай.",
      en: "Specialises in colour and colour correction. 12 years of experience.",
    },
    serviceIds: ["womens-cut", "colour", "blow-dry"],
  },
  {
    id: "temuulen",
    name: { mn: "Тэмүүлэн", en: "Temuulen" },
    role: { mn: "Үсчин", en: "Hair stylist" },
    bio: {
      mn: "Эрэгтэй засалт, богино загварын нарийн хэлбэр.",
      en: "Men's cuts and precise short shapes.",
    },
    serviceIds: ["womens-cut", "mens-cut", "blow-dry"],
  },
  {
    id: "sarnai",
    name: { mn: "Сарнай", en: "Sarnai" },
    role: {
      mn: "Хумс, хөмсөг, сормуусны мастер",
      en: "Nail, brow & lash artist",
    },
    bio: {
      mn: "Гель будалт, сормуус өргөлт, хөмсөгний хэлбэр.",
      en: "Gel polish, lash lifts and brow shaping.",
    },
    serviceIds: ["manicure", "gel-polish", "brow-shaping", "lash-lift"],
  },
];

export function getStylistsForService(serviceId: ServiceId): Stylist[] {
  return team.filter((stylist) => stylist.serviceIds.includes(serviceId));
}
