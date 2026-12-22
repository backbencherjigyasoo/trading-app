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
  let n = 0;
  vi.stubGlobal("crypto", { randomUUID: () => `id-${++n}` });
  const { useAlertStore } = await import("./alertStore");
  const { usePriceStore } = await import("@/market/priceStore");
  useAlertStore.persist.rehydrate();
  usePriceStore.getState().loadQuotes([]); // marks the prices as loaded, at the starting prices
  return { alerts: useAlertStore, prices: usePriceStore };
}

const tick = (ltp: number, symbol: "TCS" | "INFY" = "TCS") => ({ symbol, ltp });
const stored = () => JSON.parse(saved.get("alerts")!).state.alerts;

describe("alertStore", () => {
  beforeEach(() => saved.clear());

  it("creates an alert against the live price and saves it", async () => {
    const { alerts, prices } = await loadStores();
    prices.getState().applyTicks([{ symbol: "TCS", ltp: 311_000, prevClose: 310_000 }]);

    expect(alerts.getState().create({ symbol: "TCS", direction: "above", targetText: "3150" })).toEqual({ ok: true });
    expect(stored()).toHaveLength(1);

    // The price is 3110, so "below 3150" is already true and can't be a future crossing.
    const rejected = alerts.getState().create({ symbol: "TCS", direction: "below", targetText: "3150" });
    expect(rejected).toMatchObject({ ok: false });
    expect(stored()).toHaveLength(1);
  });

  it("will not create an alert before prices have loaded", async () => {
    const { alerts, prices } = await loadStores();
    prices.setState({ ready: false });
    expect(alerts.getState().create({ symbol: "TCS", direction: "above", targetText: "3150" })).toMatchObject({
      ok: false,
      error: expect.stringContaining("loading"),
    });
  });

  it("fires once per alert, then never again", async () => {
    const { alerts } = await loadStores();
    alerts.getState().create({ symbol: "TCS", direction: "above", targetText: "3150" });

    expect(alerts.getState().processTick(tick(314_000))).toEqual([]);
    expect(alerts.getState().processTick(tick(315_000))).toHaveLength(1);
    expect(alerts.getState().processTick(tick(316_000))).toEqual([]);
    expect(alerts.getState().processTick(tick(314_000))).toEqual([]);
    expect(alerts.getState().processTick(tick(316_000))).toEqual([]); // crosses again, but it is a one-shot alert
    expect(alerts.getState().alerts[0]).toMatchObject({ status: "triggered", triggeredPrice: 315_000 });
  });

  it("returns every alert reached by one tick", async () => {
    const { alerts } = await loadStores();
    for (const target of ["3110", "3120", "3130", "3200"]) {
      alerts.getState().create({ symbol: "TCS", direction: "above", targetText: target });
    }
    alerts.getState().create({ symbol: "INFY", direction: "above", targetText: "1560" });

    const fired = alerts.getState().processTick(tick(313_500));
    expect(fired.map((a) => a.target).sort()).toEqual([311_000, 312_000, 313_000]);
    expect(alerts.getState().alerts.filter((a) => a.status === "active")).toHaveLength(2);
  });

  it("does not fire again after a reload", async () => {
    const first = await loadStores();
    first.alerts.getState().create({ symbol: "TCS", direction: "above", targetText: "3150" });
    first.alerts.getState().processTick(tick(315_000));

    const reloaded = await loadStores();
    expect(reloaded.alerts.getState().alerts[0].status).toBe("triggered");
    expect(reloaded.alerts.getState().processTick(tick(320_000))).toEqual([]);
  });

  it("never fires a deleted alert", async () => {
    const { alerts } = await loadStores();
    alerts.getState().create({ symbol: "TCS", direction: "above", targetText: "3150" });
    alerts.getState().remove(alerts.getState().alerts[0].id);

    expect(alerts.getState().processTick(tick(320_000))).toEqual([]);
    expect(stored()).toEqual([]);
  });

  it("respects an alert another tab deleted or already fired", async () => {
    const { alerts } = await loadStores();
    alerts.getState().create({ symbol: "TCS", direction: "above", targetText: "3150" });
    const [alert] = alerts.getState().alerts;

    // The other tab deleted it.
    saved.set("alerts", JSON.stringify({ state: { alerts: [] }, version: 1 }));
    expect(alerts.getState().processTick(tick(320_000))).toEqual([]);

    // The other tab fired it.
    saved.set(
      "alerts",
      JSON.stringify({ state: { alerts: [{ ...alert, status: "triggered", triggeredAt: 1, triggeredPrice: 315_000 }] }, version: 1 }),
    );
    expect(alerts.getState().processTick(tick(320_000))).toEqual([]);
  });

  it("handles a thousand ticks quickly when no alert is reached", async () => {
    const { alerts } = await loadStores();
    alerts.getState().create({ symbol: "TCS", direction: "above", targetText: "9000" });
    const start = performance.now();
    for (let i = 0; i < 1000; i++) alerts.getState().processTick(tick(310_000 + i));
    expect(performance.now() - start).toBeLessThan(100);
  });

  it.each([
    ["not JSON", "{oops"],
    ["wrong shape", JSON.stringify({ state: { alerts: "nope" }, version: 1 })],
    ["bad alert", JSON.stringify({ state: { alerts: [{ id: "x", symbol: "FAKE" }] }, version: 1 })],
  ])("starts with no alerts when saved data is damaged: %s", async (_name, raw) => {
    saved.set("alerts", raw);
    const { alerts } = await loadStores();
    expect(alerts.getState().alerts).toEqual([]);
    expect(alerts.persist.hasHydrated()).toBe(true);
  });
});
