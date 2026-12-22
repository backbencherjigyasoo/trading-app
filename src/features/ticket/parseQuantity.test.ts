import { describe, expect, it } from "vitest";
import { parseQuantity } from "./parseQuantity";

describe("parseQuantity", () => {
  it("reads whole numbers", () => {
    expect(parseQuantity("10")).toBe(10);
    expect(parseQuantity(" 007 ")).toBe(7);
  });

  it("keeps fractions and negatives so the rules can reject them", () => {
    expect(parseQuantity("1.5")).toBe(1.5);
    expect(parseQuantity("-3")).toBe(-3);
    expect(parseQuantity("0")).toBe(0);
  });

  it.each(["", "  ", "abc", "1e3", "1,000", "0x10", "--1", "5 5"])("rejects %j", (text) => {
    expect(parseQuantity(text)).toBeNaN();
  });
});
