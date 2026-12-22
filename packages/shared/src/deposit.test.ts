import { describe, expect, it } from "vitest";
import { splitPrice } from "./deposit";
import { services } from "./services";

describe("splitPrice", () => {
  it("takes 20% as the deposit", () => {
    expect(splitPrice(45_000)).toEqual({ deposit: 9_000, balance: 36_000 });
    expect(splitPrice(120_000)).toEqual({ deposit: 24_000, balance: 96_000 });
  });

  it("rounds to whole tugrik", () => {
    expect(splitPrice(12_342)).toEqual({ deposit: 2_468, balance: 9_874 });
    expect(splitPrice(12_343)).toEqual({ deposit: 2_469, balance: 9_874 });
  });

  it.each(services)("adds back up to the price of $id", ({ price }) => {
    const { deposit, balance } = splitPrice(price);
    expect(Number.isInteger(deposit)).toBe(true);
    expect(deposit + balance).toBe(price);
  });
});
