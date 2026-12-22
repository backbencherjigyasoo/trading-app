import { PRICE_STEP, priceBounds } from "./nextPrice";
import { initialQuotes, type Quotes } from "./quote";
import { SYMBOLS } from "./stocks";

const STORAGE_KEY = "market-quotes";

type ReadableStorage = Pick<Storage, "getItem">;
type WritableStorage = Pick<Storage, "setItem">;

/**
 * Last saved prices, so a reload carries on from where the market was.
 * Falls back to the starting prices if nothing usable is saved.
 * The previous close always comes from the stock list, so "change" stays meaningful.
 */
export function loadQuotes(storage: ReadableStorage): Quotes {
  const fresh = initialQuotes();
  try {
    const saved: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? "null");
    if (typeof saved !== "object" || saved === null) return fresh;

    const quotes = initialQuotes();
    for (const symbol of SYMBOLS) {
      const ltp = (saved as Record<string, unknown>)[symbol];
      const { min, max } = priceBounds(quotes[symbol].prevClose);
      const valid =
        typeof ltp === "number" &&
        Number.isSafeInteger(ltp) &&
        ltp % PRICE_STEP === 0 &&
        ltp >= min &&
        ltp <= max;
      if (!valid) return fresh;
      quotes[symbol].ltp = ltp;
    }
    return quotes;
  } catch {
    return fresh;
  }
}

export function saveQuotes(storage: WritableStorage, quotes: Quotes): void {
  try {
    const ltps = Object.fromEntries(SYMBOLS.map((symbol) => [symbol, quotes[symbol].ltp]));
    storage.setItem(STORAGE_KEY, JSON.stringify(ltps));
  } catch {
    // Storage may be full or blocked. Prices just start fresh next time.
  }
}
