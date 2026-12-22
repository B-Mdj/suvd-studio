/** 8 digits with an optional +976, after separators are stripped. */
export const MN_PHONE_REGEX = /^(?:\+976)?\d{8}$/;

export function stripPhoneSeparators(phone: string): string {
  return phone.replace(/[\s-]/g, "");
}

/** Canonical form for storage: "+97699112233". Expects a valid phone. */
export function toE164(phone: string): string {
  return phone.startsWith("+976") ? phone : `+976${phone}`;
}
