import type { StockSymbol } from "../market/stocks";
import type { Paise } from "./money";
import type { Holding } from "./portfolio";

/** Looks up the current price of a stock. */
export type LtpOf = (symbol: StockSymbol) => Paise;

export function currentValue(holding: Holding, ltp: Paise): Paise {
  return holding.quantity * ltp;
}

/** Profit or loss on the shares still held: what they are worth now minus what they cost. */
export function profitAndLoss(holding: Holding, ltp: Paise): Paise {
  return currentValue(holding, ltp) - holding.totalCost;
}

export interface Summary {
  invested: Paise;
  currentValue: Paise;
  pnl: Paise;
}

/** Totals over all holdings. Built from the same per-holding numbers the rows show. */
export function summarize(holdings: readonly Holding[], ltpOf: LtpOf): Summary {
  let invested = 0;
  let value = 0;
  for (const holding of holdings) {
    invested += holding.totalCost;
    value += currentValue(holding, ltpOf(holding.symbol));
  }
  return { invested, currentValue: value, pnl: value - invested };
}

export type SortKey = "pnl" | "symbol" | "value";
export type SortDirection = "asc" | "desc";

/** Symbols read best A to Z; money reads best biggest first. */
export function defaultDirection(key: SortKey): SortDirection {
  return key === "symbol" ? "asc" : "desc";
}

export function sortHoldings(
  holdings: readonly Holding[],
  ltpOf: LtpOf,
  key: SortKey,
  direction: SortDirection,
): Holding[] {
  const sign = direction === "asc" ? 1 : -1;
  const measure = (holding: Holding) =>
    key === "pnl"
      ? profitAndLoss(holding, ltpOf(holding.symbol))
      : currentValue(holding, ltpOf(holding.symbol));

  return [...holdings].sort((a, b) => {
    const primary = key === "symbol" ? a.symbol.localeCompare(b.symbol) : measure(a) - measure(b);
    // Equal values keep a fixed order, so rows don't swap places for no reason.
    return primary !== 0 ? sign * primary : a.symbol.localeCompare(b.symbol);
  });
}
