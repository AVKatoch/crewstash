import { describe, expect, it } from "vitest";
import { money, signedMoney } from "./validation";

describe("money", () => {
  it("accepts a normal positive amount", () => {
    expect(money().parse(1000)).toBe(1000);
  });

  it("accepts zero", () => {
    expect(money().parse(0)).toBe(0);
  });

  it("rejects negative amounts", () => {
    expect(() => money().parse(-1)).toThrow();
  });

  it("rejects amounts above the cap", () => {
    expect(() => money().parse(1_000_000_001)).toThrow();
  });

  it("rejects Infinity", () => {
    expect(() => money().parse(Number.POSITIVE_INFINITY)).toThrow();
  });

  it("rejects NaN", () => {
    expect(() => money().parse(Number.NaN)).toThrow();
  });

  it("coerces numeric strings from form data", () => {
    expect(money().parse("42.50")).toBe(42.5);
  });
});

describe("signedMoney", () => {
  it("accepts negative amounts within the cap", () => {
    expect(signedMoney().parse(-500)).toBe(-500);
  });

  it("rejects amounts below the negative cap", () => {
    expect(() => signedMoney().parse(-1_000_000_001)).toThrow();
  });

  it("rejects -Infinity", () => {
    expect(() => signedMoney().parse(Number.NEGATIVE_INFINITY)).toThrow();
  });
});
