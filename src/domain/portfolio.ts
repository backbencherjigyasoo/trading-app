import { rupeesToPaise, type Paise } from "./money";
import type { StockSymbol } from "../market/stocks";

export type Side = "BUY" | "SELL";

export interface Holding {
  symbol: StockSymbol;
  quantity: number;
  /** Total paid for the shares still held. Average cost is derived from it. */
  totalCost: Paise;
}

export interface Order {
  id: string;
  symbol: StockSymbol;
  side: Side;
  quantity: number;
  /** Price per share the order executed at. */
  price: Paise;
  /** quantity × price. */
  value: Paise;
  placedAt: number;
}

export interface Portfolio {
  balance: Paise;
  holdings: Holding[];
  /** Newest first. */
  orders: Order[];
}

export const INITIAL_BALANCE: Paise = rupeesToPaise(1_000_000);

export function createPortfolio(): Portfolio {
  return { balance: INITIAL_BALANCE, holdings: [], orders: [] };
}

/** For display only. Use totalCost for any calculation. */
export function averageCost(holding: Holding): number {
  return holding.totalCost / holding.quantity;
}
