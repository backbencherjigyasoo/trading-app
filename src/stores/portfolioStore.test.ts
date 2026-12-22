import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = new Map<string, string>();

async function loadStores() {
  vi.resetModules();
  // zustand's persist reads window.localStorage, which Node doesn't have.
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => void saved.set(key, value),
      removeItem: (key: string) => void saved.delete(key),
    },
  });
  const { usePortfolioStore } = await import("./portfolioStore");
  const { usePriceStore } = await import("@/market/priceStore");
  usePortfolioStore.persist.rehydrate();
  return { portfolio: usePortfolioStore, prices: usePriceStore };
}

const buy = (id: string, quantity: number) =>
  ({ id, symbol: "TCS", side: "BUY", quantity }) as const;

describe("portfolioStore", () => {
  beforeEach(() => saved.clear());

  it("starts with the fixed balance and no holdings", async () => {
    const { portfolio } = await loadStores();
    expect(portfolio.getState()).toMatchObject({ balance: 100_000_000, holdings: [], orders: [] });
  });

  it("executes at the latest LTP, not an earlier one", async () => {
    const { portfolio, prices } = await loadStores();
    prices.getState().applyTicks([{ symbol: "TCS", ltp: 320_000, prevClose: 310_000 }]);

    const result = portfolio.getState().placeOrder(buy("a", 2));

    expect(result).toMatchObject({ ok: true, order: { price: 320_000, value: 640_000 } });
    expect(portfolio.getState().balance).toBe(100_000_000 - 640_000);
  });

  it("places one order when submitted twice with the same id", async () => {
    const { portfolio } = await loadStores();
    portfolio.getState().placeOrder(buy("a", 1));
    const second = portfolio.getState().placeOrder(buy("a", 1));

    expect(second.ok).toBe(false);
    expect(portfolio.getState().orders).toHaveLength(1);
  });

  it("restores saved data after a reload", async () => {
    const first = await loadStores();
    first.portfolio.getState().placeOrder(buy("a", 3));

    const reloaded = await loadStores();
    expect(reloaded.portfolio.getState().holdings).toMatchObject([{ symbol: "TCS", quantity: 3 }]);
    expect(reloaded.portfolio.getState().orders).toHaveLength(1);
  });

  it("does not save the action functions or prices", async () => {
    const { portfolio } = await loadStores();
    portfolio.getState().placeOrder(buy("a", 1));
    const stored = JSON.parse(saved.get("portfolio")!).state;
    expect(Object.keys(stored).sort()).toEqual(["balance", "holdings", "orders"]);
  });

  it("uses another tab's latest wallet before placing an order", async () => {
    const { portfolio } = await loadStores();
    // Another tab spent almost everything and wrote it to storage.
    saved.set(
      "portfolio",
      JSON.stringify({ state: { balance: 1_000, holdings: [], orders: [] }, version: 1 }),
    );

    const result = portfolio.getState().placeOrder(buy("a", 1));

    expect(result.ok).toBe(false);
    expect(portfolio.getState().balance).toBe(1_000);
  });

  it.each([
    ["not JSON", "{oops"],
    ["wrong shape", JSON.stringify({ state: { balance: "lots" }, version: 1 })],
    ["negative balance", JSON.stringify({ state: { balance: -5, holdings: [], orders: [] }, version: 1 })],
    [
      "fractional quantity",
      JSON.stringify({
        state: { balance: 5, holdings: [{ symbol: "TCS", quantity: 1.5, totalCost: 5 }], orders: [] },
        version: 1,
      }),
    ],
    [
      "unknown stock",
      JSON.stringify({
        state: { balance: 5, holdings: [{ symbol: "FAKE", quantity: 1, totalCost: 5 }], orders: [] },
        version: 1,
      }),
    ],
  ])("falls back to a fresh portfolio for damaged data: %s", async (_name, raw) => {
    saved.set("portfolio", raw);
    const { portfolio } = await loadStores();
    expect(portfolio.getState()).toMatchObject({ balance: 100_000_000, holdings: [], orders: [] });
    // The screen waits for this, so it must not stay false when saved data is damaged.
    expect(portfolio.persist.hasHydrated()).toBe(true);
  });
});
