import { describe, expect, it } from "vitest";
import { makeRef } from "./reference";
import { availabilityQuerySchema, phoneSchema } from "./schemas";
import { serviceIds } from "./services";
import { getStylistsForService } from "./team";

describe("phoneSchema", () => {
  it.each(["99112233", "+97699112233", "9911-2233", "+976 9911 2233"])(
    "normalises %s",
    (phone) => expect(phoneSchema.parse(phone)).toBe("+97699112233"),
  );

  it.each(["9911223", "991122334", "97699112233", "+1 9911 2233", "phone"])(
    "rejects %s",
    (phone) => expect(phoneSchema.safeParse(phone).success).toBe(false),
  );
});

it("rejects impossible calendar dates", () => {
  const query = { serviceId: "manicure", stylistId: "any", date: "2027-02-30" };
  expect(availabilityQuerySchema.safeParse(query).success).toBe(false);
});

it("makes references in the SV-XXXXXX format", () => {
  expect(makeRef()).toMatch(/^SV-[2-9A-HJ-NP-Z]{6}$/);
});

it.each(serviceIds)("has a stylist for %s", (id) => {
  expect(getStylistsForService(id)).not.toHaveLength(0);
});
