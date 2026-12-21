import type { Paise } from "../domain/money";
import { STARTING_PRICES, SYMBOLS, type StockSymbol } from "./stocks";

export interface Quote {
  symbol: StockSymbol;
  /** Last traded price. */
  ltp: Paise;
  prevClose: Paise;
}

export type Quotes = Record<StockSymbol, Quote>;

export function initialQuotes(): Quotes {
  return Object.fromEntries(
    SYMBOLS.map((symbol) => {
      const price = STARTING_PRICES[symbol];
      return [symbol, { symbol, ltp: price, prevClose: price }];
    }),
  ) as Quotes;
}
