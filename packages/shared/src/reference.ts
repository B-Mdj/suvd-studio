// 32 symbols without the easily confused 0/O and 1/I, so `byte % 32` is unbiased.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const LENGTH = 6;

export const REFERENCE_REGEX = /^SV-[2-9A-HJ-NP-Z]{6}$/;

/** Booking reference, e.g. "SV-7K2MQX". */
export function makeRef(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(LENGTH));
  const code = Array.from(bytes, (byte) => ALPHABET.charAt(byte % ALPHABET.length));
  return `SV-${code.join("")}`;
}
