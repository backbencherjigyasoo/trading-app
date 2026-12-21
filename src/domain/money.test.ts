import { describe, expect, it } from "vitest";
import {
  formatPaise,
  formatSignedPaise,
  formatSignedPercent,
  percentChange,
  rupeesToPaise,
} from "./money";

describe("money", () => {
  it("converts rupees to whole paise", () => {
    expect(rupeesToPaise(1450.55)).toBe(145055);
    expect(rupeesToPaise(0.1) + rupeesToPaise(0.2)).toBe(rupeesToPaise(0.3));
  });

  it("formats with Indian digit grouping", () => {
    expect(formatPaise(100_000_000)).toBe("₹10,00,000.00");
  });

  it("calculates percentage change", () => {
    expect(percentChange(11_000, 10_000)).toBe(10);
    expect(percentChange(5, 0)).toBe(0);
  });

  it("shows the sign of a change", () => {
    expect(formatSignedPaise(1240)).toBe("+₹12.40");
    expect(formatSignedPaise(-880)).toBe("-₹8.80");
    expect(formatSignedPercent(0.4)).toBe("+0.40%");
    expect(formatSignedPercent(0)).toBe("0.00%");
  });
});
