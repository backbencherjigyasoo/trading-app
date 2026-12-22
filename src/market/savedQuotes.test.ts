import { describe, expect, it } from "vitest";
import { initialQuotes } from "./quote";
import { loadQuotes, saveQuotes } from "./savedQuotes";

function memoryStorage(initial?: string) {
  let value = initial ?? null;
  return {
    getItem: () => value,
    setItem: (_key: string, next: string) => void (value = next),
  };
}

describe("savedQuotes", () => {
  it("restores the prices that were saved", () => {
    const quotes = initialQuotes();
    quotes.TCS.ltp = 312_345 - (312_345 % 5);
    const storage = memoryStorage();

    saveQuotes(storage, quotes);

    expect(loadQuotes(storage).TCS.ltp).toBe(quotes.TCS.ltp);
  });

  it("keeps the previous close from the stock list", () => {
    const quotes = initialQuotes();
    quotes.TCS.ltp += 500;
    const storage = memoryStorage();
    saveQuotes(storage, quotes);

    const loaded = loadQuotes(storage);
    expect(loaded.TCS.prevClose).toBe(initialQuotes().TCS.prevClose);
    expect(loaded.TCS.ltp - loaded.TCS.prevClose).toBe(500);
  });

  it("starts fresh when nothing is saved", () => {
    expect(loadQuotes(memoryStorage())).toEqual(initialQuotes());
  });

  const saved = (override: Record<string, unknown>) =>
    JSON.stringify({
      ...Object.fromEntries(Object.values(initialQuotes()).map((q) => [q.symbol, q.ltp])),
      ...override,
    });

  it.each([
    ["not JSON", "{oops"],
    ["not an object", "42"],
    ["a stock is missing", JSON.stringify({ TCS: 310_000 })],
    ["price outside the daily band", saved({ TCS: 999_999 })],
    ["price off the 5 paise step", saved({ TCS: 310_003 })],
    ["fractional price", saved({ TCS: 310_000.5 })],
    ["price is text", saved({ TCS: "310000" })],
  ])("starts fresh when the saved data is damaged: %s", (_name, raw) => {
    expect(loadQuotes(memoryStorage(raw))).toEqual(initialQuotes());
  });

  it("does not throw when storage is full", () => {
    const full = {
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(() => saveQuotes(full, initialQuotes())).not.toThrow();
  });
});
