import { formatPaise, type Paise } from "./money";
import type { Holding, Order, Portfolio, Side } from "./portfolio";
import type { StockSymbol } from "../market/stocks";

export interface OrderRequest {
  /** Unique per submit, so the same order can't be placed twice. */
  id: string;
  symbol: StockSymbol;
  side: Side;
  quantity: number;
  /** The LTP read at the moment of submission. */
  ltp: Paise;
  now: number;
}

export type OrderResult =
  | { ok: true; portfolio: Portfolio; order: Order }
  | { ok: false; error: string };

const fail = (error: string): OrderResult => ({ ok: false, error });

/** Executes a market order against the portfolio. Never mutates its input. */
export function placeOrder(
  portfolio: Portfolio,
  request: OrderRequest,
): OrderResult {
  const { id, symbol, side, quantity, ltp, now } = request;

  if (portfolio.orders.some((order) => order.id === id)) {
    return fail("This order has already been placed.");
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return fail("Quantity must be a whole number greater than 0.");
  }
  const value = quantity * ltp;
  if (!Number.isSafeInteger(value)) {
    return fail("Quantity is too large.");
  }

  const holding = portfolio.holdings.find((h) => h.symbol === symbol);
  const order: Order = {
    id,
    symbol,
    side,
    quantity,
    price: ltp,
    value,
    placedAt: now,
  };

  if (side === "BUY") {
    if (value > portfolio.balance) {
      return fail(
        `Insufficient balance. Order value is ${formatPaise(value)}, available ${formatPaise(portfolio.balance)}.`,
      );
    }
    return {
      ok: true,
      order,
      portfolio: {
        balance: portfolio.balance - value,
        holdings: withHolding(portfolio.holdings, {
          symbol,
          quantity: (holding?.quantity ?? 0) + quantity,
          totalCost: (holding?.totalCost ?? 0) + value,
        }),
        orders: [order, ...portfolio.orders],
      },
    };
  }

  if (!holding) return fail(`You don't hold any ${symbol}.`);
  if (quantity > holding.quantity) {
    return fail(`You hold only ${holding.quantity} ${symbol}.`);
  }
  const remaining = holding.quantity - quantity;
  return {
    ok: true,
    order,
    portfolio: {
      balance: portfolio.balance + value,
      holdings: withHolding(portfolio.holdings, {
        symbol,
        quantity: remaining,
        totalCost: holding.totalCost - costOfShares(holding, quantity),
      }),
      orders: [order, ...portfolio.orders],
    },
  };
}

/** The part of a holding's cost that belongs to `quantity` shares, rounded to the nearest paise. */
function costOfShares(holding: Holding, quantity: number): Paise {
  if (quantity === holding.quantity) return holding.totalCost;
  // BigInt keeps the multiplication exact for large holdings.
  const cost = BigInt(holding.totalCost);
  const held = BigInt(holding.quantity);
  const two = BigInt(2);
  return Number((cost * BigInt(quantity) * two + held) / (held * two));
}

/** Replaces or adds a holding, and drops it when nothing is left. */
function withHolding(holdings: Holding[], next: Holding): Holding[] {
  const others = holdings.filter((h) => h.symbol !== next.symbol);
  if (next.quantity === 0) return others;
  const exists = others.length !== holdings.length;
  return exists
    ? holdings.map((h) => (h.symbol === next.symbol ? next : h))
    : [...holdings, next];
}
