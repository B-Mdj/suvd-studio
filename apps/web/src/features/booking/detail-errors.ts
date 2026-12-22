import { createAppointmentSchema } from "@suvd/shared";
import type { BookingText } from "@/content/types";

type DetailError = keyof BookingText["details"]["errors"];

export interface DetailErrors {
  name?: DetailError;
  phone?: DetailError;
}

const { name: nameSchema, phone: phoneSchema } = createAppointmentSchema.shape;

export function getDetailErrors({ name, phone }: { name: string; phone: string }): DetailErrors {
  const errors: DetailErrors = {};
  if (!nameSchema.safeParse(name).success) {
    errors.name = name.trim() ? "nameLength" : "nameRequired";
  }
  if (!phoneSchema.safeParse(phone).success) {
    errors.phone = phone.trim() ? "phoneInvalid" : "phoneRequired";
  }
  return errors;
}
