import { describe, expect, it } from "vitest";
import { rupeesToPaise } from "./money";
import {
  currentValue,
  defaultDirection,
  profitAndLoss,
  sortHoldings,
  summarize,
  type LtpOf,
} from "./holdings";
import type { Holding } from "./portfolio";

const holding = (symbol: Holding["symbol"], quantity: number, costPerShare: number): Holding => ({
  symbol,
  quantity,
  totalCost: quantity * rupeesToPaise(costPerShare),
});

const prices: Record<string, number> = {
  TCS: rupeesToPaise(3150),
  INFY: rupeesToPaise(1500),
  ITC: rupeesToPaise(410),
};
const ltpOf: LtpOf = (symbol) => prices[symbol];

const tcs = holding("TCS", 10, 3100); // +₹500
const infy = holding("INFY", 20, 1550); // -₹1,000
const itc = holding("ITC", 100, 400); // +₹1,000

describe("holdings", () => {
  it("values a holding and finds its profit or loss", () => {
    expect(currentValue(tcs, ltpOf("TCS"))).toBe(rupeesToPaise(31_500));
    expect(profitAndLoss(tcs, ltpOf("TCS"))).toBe(rupeesToPaise(500));
    expect(profitAndLoss(infy, ltpOf("INFY"))).toBe(rupeesToPaise(-1000));
  });

  it("summary equals the sum of the rows", () => {
    const holdings = [tcs, infy, itc];
    const summary = summarize(holdings, ltpOf);

    const rows = holdings.map((h) => ({
      cost: h.totalCost,
      value: currentValue(h, ltpOf(h.symbol)),
      pnl: profitAndLoss(h, ltpOf(h.symbol)),
    }));
    expect(summary.invested).toBe(rows.reduce((sum, r) => sum + r.cost, 0));
    expect(summary.currentValue).toBe(rows.reduce((sum, r) => sum + r.value, 0));
    expect(summary.pnl).toBe(rows.reduce((sum, r) => sum + r.pnl, 0));
    expect(summary.pnl).toBe(summary.currentValue - summary.invested);
  });

  it("has an all-zero summary with no holdings", () => {
    expect(summarize([], ltpOf)).toEqual({ invested: 0, currentValue: 0, pnl: 0 });
  });

  it("sorts by P&L, biggest gain first by default", () => {
    const order = sortHoldings([tcs, infy, itc], ltpOf, "pnl", defaultDirection("pnl"));
    expect(order.map((h) => h.symbol)).toEqual(["ITC", "TCS", "INFY"]);
  });

  it("sorts by P&L ascending", () => {
    const order = sortHoldings([tcs, infy, itc], ltpOf, "pnl", "asc");
    expect(order.map((h) => h.symbol)).toEqual(["INFY", "TCS", "ITC"]);
  });

  it("sorts by symbol and by current value", () => {
    expect(sortHoldings([tcs, infy, itc], ltpOf, "symbol", "asc").map((h) => h.symbol)).toEqual([
      "INFY",
      "ITC",
      "TCS",
    ]);
    // values: TCS 31,500 | INFY 30,000 | ITC 41,000
    expect(sortHoldings([tcs, infy, itc], ltpOf, "value", "desc").map((h) => h.symbol)).toEqual([
      "ITC",
      "TCS",
      "INFY",
    ]);
  });

  it("re-orders when prices move", () => {
    const before = sortHoldings([tcs, itc], ltpOf, "pnl", "desc");
    expect(before.map((h) => h.symbol)).toEqual(["ITC", "TCS"]);

    const moved: LtpOf = (symbol) => (symbol === "ITC" ? rupeesToPaise(405) : ltpOf(symbol)); // ITC P&L -> +₹500
    const tied = sortHoldings([tcs, itc], moved, "pnl", "desc");
    expect(tied.map((h) => h.symbol)).toEqual(["ITC", "TCS"]); // equal P&L: symbol order, stable

    const lower: LtpOf = (symbol) => (symbol === "ITC" ? rupeesToPaise(402) : ltpOf(symbol)); // +₹200
    expect(sortHoldings([tcs, itc], lower, "pnl", "desc").map((h) => h.symbol)).toEqual(["TCS", "ITC"]);
  });

  it("does not change the list it is given", () => {
    const holdings = [tcs, infy, itc];
    sortHoldings(holdings, ltpOf, "pnl", "desc");
    expect(holdings.map((h) => h.symbol)).toEqual(["TCS", "INFY", "ITC"]);
  });
});
