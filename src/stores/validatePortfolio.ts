import type { Portfolio } from "@/domain/portfolio";
import { SYMBOLS } from "@/market/stocks";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isPaise = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;
const isQuantity = (value: unknown) => Number.isSafeInteger(value) && (value as number) > 0;
const isSymbol = (value: unknown) => (SYMBOLS as readonly unknown[]).includes(value);

/** Checks data read from localStorage, which anyone can edit or corrupt. */
export function isPortfolio(value: unknown): value is Portfolio {
  if (!isRecord(value)) return false;
  const { balance, holdings, orders } = value;
  return (
    isPaise(balance) &&
    Array.isArray(holdings) &&
    holdings.every(
      (h) => isRecord(h) && isSymbol(h.symbol) && isQuantity(h.quantity) && isPaise(h.totalCost),
    ) &&
    Array.isArray(orders) &&
    orders.every(
      (o) =>
        isRecord(o) &&
        typeof o.id === "string" &&
        isSymbol(o.symbol) &&
        (o.side === "BUY" || o.side === "SELL") &&
        isQuantity(o.quantity) &&
        isPaise(o.price) &&
        isPaise(o.value) &&
        Number.isFinite(o.placedAt),
    )
  );
}
