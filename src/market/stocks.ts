import { rupeesToPaise, type Paise } from "../domain/money";

export const SYMBOLS = [
  "RELIANCE",
  "TCS",
  "INFY",
  "HDFCBANK",
  "ICICIBANK",
  "SBIN",
  "ITC",
  "LT",
  "BHARTIARTL",
  "AXISBANK",
] as const;

export type StockSymbol = (typeof SYMBOLS)[number];

/** Illustrative prices, not real market data. */
export const STARTING_PRICES: Record<StockSymbol, Paise> = {
  RELIANCE: rupeesToPaise(1450),
  TCS: rupeesToPaise(3100),
  INFY: rupeesToPaise(1550),
  HDFCBANK: rupeesToPaise(980),
  ICICIBANK: rupeesToPaise(1380),
  SBIN: rupeesToPaise(820),
  ITC: rupeesToPaise(410),
  LT: rupeesToPaise(3600),
  BHARTIARTL: rupeesToPaise(1900),
  AXISBANK: rupeesToPaise(1180),
};
