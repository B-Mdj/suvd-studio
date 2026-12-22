import type { ServiceId } from "./services";
import type { Localized } from "./types";

export const stylistIds = ["nomin", "temuulen", "sarnai"] as const;

export type StylistId = (typeof stylistIds)[number];

/** Fictional people. */
export interface Stylist {
  id: StylistId;
  name: Localized;
  role: Localized;
  serviceIds: readonly ServiceId[];
}

export const team: readonly Stylist[] = [
  {
    id: "nomin",
    name: { mn: "Номин-Эрдэнэ", en: "Nomin-Erdene" },
    role: { mn: "Ахлах үсчин, будагч", en: "Senior stylist & colourist" },
    serviceIds: ["womens-cut", "colour", "blow-dry"],
  },
  {
    id: "temuulen",
    name: { mn: "Тэмүүлэн", en: "Temuulen" },
    role: { mn: "Үсчин", en: "Hair stylist" },
    serviceIds: ["womens-cut", "mens-cut", "blow-dry"],
  },
  {
    id: "sarnai",
    name: { mn: "Сарнай", en: "Sarnai" },
    role: {
      mn: "Хумс, хөмсөг, сормуусны мастер",
      en: "Nail, brow & lash artist",
    },
    serviceIds: ["manicure", "gel-polish", "brow-shaping", "lash-lift"],
  },
];

export function getStylistsForService(serviceId: ServiceId): Stylist[] {
  return team.filter((stylist) => stylist.serviceIds.includes(serviceId));
}
