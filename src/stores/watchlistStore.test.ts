import { beforeEach, describe, expect, it, vi } from "vitest";

const saved = new Map<string, string>();

async function loadStore() {
  vi.resetModules();
  // zustand's persist reads window.localStorage, which Node doesn't have.
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => void saved.set(key, value),
      removeItem: (key: string) => void saved.delete(key),
    },
  });
  vi.stubGlobal("crypto", { randomUUID: (() => { let n = 0; return () => `id-${++n}`; })() });
  const { useWatchlistStore } = await import("./watchlistStore");
  useWatchlistStore.persist.rehydrate();
  return useWatchlistStore;
}

const stored = () => JSON.parse(saved.get("watchlists")!).state.lists;

describe("watchlistStore", () => {
  beforeEach(() => saved.clear());

  it("starts with one default watchlist", async () => {
    const store = await loadStore();
    expect(store.getState().lists).toHaveLength(1);
    expect(store.getState().lists[0].name).toBe("My Watchlist");
  });

  it("creates a list, returns its id, and saves it", async () => {
    const store = await loadStore();
    const result = store.getState().createList("Banks");

    expect(result).toEqual({ ok: true, id: "id-1" });
    expect(stored().map((l: { name: string }) => l.name)).toEqual(["My Watchlist", "Banks"]);
  });

  it("returns the reason when a name is rejected, and saves nothing", async () => {
    const store = await loadStore();
    expect(store.getState().createList("my watchlist")).toMatchObject({ ok: false });
    expect(saved.has("watchlists")).toBe(false);
  });

  it("restores lists, their stocks and their order after a reload", async () => {
    const first = await loadStore();
    const id = (first.getState().createList("Banks") as { id: string }).id;
    first.getState().addStock(id, "SBIN");
    first.getState().addStock(id, "AXISBANK");
    first.getState().moveStock(id, "AXISBANK", "SBIN");

    const reloaded = await loadStore();
    expect(reloaded.getState().lists[1]).toEqual({
      id,
      name: "Banks",
      symbols: ["AXISBANK", "SBIN"],
    });
  });

  it("keeps a removed stock removed after a reload", async () => {
    const first = await loadStore();
    first.getState().removeStock("default", "TCS");

    const reloaded = await loadStore();
    expect(reloaded.getState().lists[0].symbols).not.toContain("TCS");
  });

  it("keeps all lists deleted after a reload", async () => {
    const first = await loadStore();
    first.getState().deleteList("default");

    const reloaded = await loadStore();
    expect(reloaded.getState().lists).toEqual([]);
  });

  it("builds on another tab's latest changes instead of overwriting them", async () => {
    const store = await loadStore();
    // Another tab created "Energy" and saved it.
    saved.set(
      "watchlists",
      JSON.stringify({
        state: { lists: [{ id: "x", name: "Energy", symbols: [] }] },
        version: 1,
      }),
    );

    store.getState().createList("Banks");

    expect(stored().map((l: { name: string }) => l.name)).toEqual(["Energy", "Banks"]);
  });

  it("says so when the list was deleted in another tab", async () => {
    const store = await loadStore();
    saved.set("watchlists", JSON.stringify({ state: { lists: [] }, version: 1 }));
    expect(store.getState().addStock("default", "SBIN")).toEqual({
      ok: false,
      error: "This watchlist no longer exists.",
    });
  });

  it.each([
    ["not JSON", "{oops"],
    ["wrong shape", JSON.stringify({ state: { lists: "nope" }, version: 1 })],
    ["unknown stock", JSON.stringify({ state: { lists: [{ id: "a", name: "A", symbols: ["FAKE"] }] }, version: 1 })],
  ])("falls back to the default list for damaged data: %s", async (_name, raw) => {
    saved.set("watchlists", raw);
    const store = await loadStore();
    expect(store.getState().lists).toEqual([
      { id: "default", name: "My Watchlist", symbols: ["RELIANCE", "TCS", "INFY", "HDFCBANK"] },
    ]);
    // The screen waits for this, so it must not stay false when saved data is damaged.
    expect(store.persist.hasHydrated()).toBe(true);
  });
});
