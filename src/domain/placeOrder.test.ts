import { describe, expect, it } from "vitest";
import { rupeesToPaise } from "./money";
import { placeOrder, type OrderRequest } from "./placeOrder";
import { averageCost, createPortfolio, type Portfolio } from "./portfolio";

let nextId = 0;
function request(overrides: Partial<OrderRequest>): OrderRequest {
  return {
    id: `order-${nextId++}`,
    symbol: "TCS",
    side: "BUY",
    quantity: 1,
    ltp: rupeesToPaise(3100),
    now: 1_000,
    ...overrides,
  };
}

function run(portfolio: Portfolio, ...requests: Partial<OrderRequest>[]): Portfolio {
  return requests.reduce((current, overrides) => {
    const result = placeOrder(current, request(overrides));
    if (!result.ok) throw new Error(result.error);
    return result.portfolio;
  }, portfolio);
}

describe("placeOrder: validation", () => {
  it.each([0, -5, 1.5, NaN, Infinity])("rejects quantity %s", (quantity) => {
    const result = placeOrder(createPortfolio(), request({ quantity }));
    expect(result.ok).toBe(false);
  });

  it("rejects quantities that overflow safe integers", () => {
    const result = placeOrder(createPortfolio(), request({ quantity: 1e15 }));
    expect(result).toMatchObject({ ok: false, error: "Quantity is too large." });
  });

  it("rejects the same order id twice", () => {
    const first = request({});
    const portfolio = placeOrder(createPortfolio(), first);
    if (!portfolio.ok) throw new Error("expected success");
    expect(placeOrder(portfolio.portfolio, first).ok).toBe(false);
  });
});

describe("placeOrder: buy", () => {
  it("reduces the balance by quantity × LTP and creates the holding", () => {
    const result = placeOrder(createPortfolio(), request({ quantity: 10 }));
    if (!result.ok) throw new Error(result.error);

    expect(result.portfolio.balance).toBe(rupeesToPaise(1_000_000 - 31_000));
    expect(result.portfolio.holdings).toEqual([
      { symbol: "TCS", quantity: 10, totalCost: rupeesToPaise(31_000) },
    ]);
    expect(result.order).toMatchObject({ side: "BUY", value: rupeesToPaise(31_000) });
  });

  it("blocks an order above the balance and leaves state alone", () => {
    const portfolio = createPortfolio();
    const result = placeOrder(portfolio, request({ quantity: 1000 }));
    expect(result).toMatchObject({ ok: false });
    expect(portfolio).toEqual(createPortfolio());
  });

  it("allows an order that uses the whole balance", () => {
    const portfolio = { ...createPortfolio(), balance: rupeesToPaise(3100) };
    const result = placeOrder(portfolio, request({ quantity: 1 }));
    expect(result).toMatchObject({ ok: true, portfolio: { balance: 0 } });
  });

  it("updates quantity and average cost on a second buy", () => {
    const portfolio = run(
      createPortfolio(),
      { quantity: 10, ltp: rupeesToPaise(100) },
      { quantity: 10, ltp: rupeesToPaise(200) },
    );
    const [holding] = portfolio.holdings;
    expect(holding.quantity).toBe(20);
    expect(averageCost(holding)).toBe(rupeesToPaise(150));
  });

  it("keeps exact paise with no floating-point drift", () => {
    const portfolio = run(createPortfolio(), { quantity: 3, ltp: 1010 }, { quantity: 7, ltp: 1010 });
    expect(portfolio.balance).toBe(rupeesToPaise(1_000_000) - 10 * 1010);
  });

  it("lists orders newest first", () => {
    const portfolio = run(createPortfolio(), { symbol: "TCS" }, { symbol: "INFY" });
    expect(portfolio.orders.map((o) => o.symbol)).toEqual(["INFY", "TCS"]);
  });
});

describe("placeOrder: sell", () => {
  const holding = () => run(createPortfolio(), { quantity: 10, ltp: rupeesToPaise(100) });

  it("blocks selling a stock you don't hold", () => {
    expect(placeOrder(createPortfolio(), request({ side: "SELL" }))).toMatchObject({ ok: false });
  });

  it("blocks selling more than held", () => {
    const result = placeOrder(holding(), request({ side: "SELL", quantity: 11 }));
    expect(result).toMatchObject({ ok: false, error: "You hold only 10 TCS." });
  });

  it("adds the proceeds to the balance and reduces the holding", () => {
    const before = holding();
    const after = run(before, { side: "SELL", quantity: 4, ltp: rupeesToPaise(120) });

    expect(after.balance).toBe(before.balance + rupeesToPaise(480));
    expect(after.holdings).toEqual([
      { symbol: "TCS", quantity: 6, totalCost: rupeesToPaise(600) },
    ]);
  });

  it("removes the holding when sold down to zero", () => {
    const after = run(holding(), { side: "SELL", quantity: 10 });
    expect(after.holdings).toEqual([]);
  });

  it("removes the cost of sold shares proportionally, in whole paise", () => {
    const bought = run(createPortfolio(), { quantity: 3, ltp: 3334 }); // cost 10002
    const partial = run(bought, { side: "SELL", quantity: 1 });
    expect(partial.holdings[0]).toMatchObject({ quantity: 2, totalCost: 6668 });

    const odd = { ...bought, holdings: [{ symbol: "TCS" as const, quantity: 3, totalCost: 10001 }] };
    const sold = run(odd, { side: "SELL", quantity: 1 });
    expect(sold.holdings[0].totalCost).toBe(6667); // 3334 removed, rounded
    expect(run(sold, { side: "SELL", quantity: 2 }).holdings).toEqual([]);
  });

  it("only touches the stock being sold", () => {
    const portfolio = run(createPortfolio(), { symbol: "TCS", quantity: 2 }, { symbol: "INFY", quantity: 5 });
    const after = run(portfolio, { symbol: "TCS", side: "SELL", quantity: 2 });
    expect(after.holdings.map((h) => h.symbol)).toEqual(["INFY"]);
  });
});
