import { describe, expect, it } from "vitest";
import {
  addSymbol,
  createWatchlist,
  defaultWatchlists,
  deleteWatchlist,
  isWatchlists,
  MAX_NAME_LENGTH,
  MAX_WATCHLISTS,
  moveSymbol,
  nameError,
  removeSymbol,
  renameWatchlist,
  type Watchlist,
} from "./watchlists";

const lists = (): Watchlist[] => [
  { id: "a", name: "Banks", symbols: ["HDFCBANK", "ICICIBANK", "SBIN"] },
  { id: "b", name: "IT", symbols: ["TCS"] },
];

function ok<T extends { ok: boolean }>(result: T) {
  if (!result.ok) throw new Error("expected success");
  return result as Extract<T, { ok: true }>;
}

describe("watchlist names", () => {
  it.each([
    ["", "Enter a name."],
    ["   ", "Enter a name."],
    ["x".repeat(MAX_NAME_LENGTH + 1), "30 characters"],
    ["banks", "already exists"],
    ["  BANKS ", "already exists"],
  ])("rejects %j", (name, message) => {
    expect(nameError(lists(), name)).toContain(message);
  });

  it("accepts a good name and trims it", () => {
    expect(nameError(lists(), "Energy")).toBeNull();
    expect(ok(createWatchlist(lists(), "c", "  Energy  ")).lists[2]).toEqual({
      id: "c",
      name: "Energy",
      symbols: [],
    });
  });

  it("lets a list keep its own name when renamed", () => {
    expect(nameError(lists(), "banks", "a")).toBeNull();
  });
});

describe("watchlist changes", () => {
  it("creates, renames and deletes lists", () => {
    const created = ok(createWatchlist(lists(), "c", "Energy")).lists;
    expect(created.map((l) => l.name)).toEqual(["Banks", "IT", "Energy"]);

    const renamed = ok(renameWatchlist(created, "c", "Oil")).lists;
    expect(renamed[2].name).toBe("Oil");

    expect(ok(deleteWatchlist(renamed, "a")).lists.map((l) => l.id)).toEqual(["b", "c"]);
  });

  it("rejects a duplicate name on rename", () => {
    expect(renameWatchlist(lists(), "b", "Banks")).toMatchObject({ ok: false });
  });

  it("caps the number of lists", () => {
    const many = Array.from({ length: MAX_WATCHLISTS }, (_, i) => ({
      id: `l${i}`,
      name: `List ${i}`,
      symbols: [],
    }));
    expect(createWatchlist(many, "x", "One more")).toMatchObject({ ok: false });
  });

  it("adds a stock once, at the end", () => {
    const added = ok(addSymbol(lists(), "b", "INFY")).lists;
    expect(added[1].symbols).toEqual(["TCS", "INFY"]);
    expect(ok(addSymbol(added, "b", "INFY")).lists[1].symbols).toEqual(["TCS", "INFY"]);
  });

  it("removes a stock only from that list", () => {
    const removed = ok(removeSymbol(lists(), "a", "SBIN")).lists;
    expect(removed[0].symbols).toEqual(["HDFCBANK", "ICICIBANK"]);
    expect(removed[1].symbols).toEqual(["TCS"]);
  });

  it("lets the same stock be in two lists", () => {
    const both = ok(addSymbol(lists(), "b", "SBIN")).lists;
    expect(both[0].symbols).toContain("SBIN");
    expect(both[1].symbols).toContain("SBIN");
  });

  it("reports a list that another tab deleted", () => {
    for (const result of [
      renameWatchlist(lists(), "gone", "X"),
      deleteWatchlist(lists(), "gone"),
      addSymbol(lists(), "gone", "TCS"),
      removeSymbol(lists(), "gone", "TCS"),
      moveSymbol(lists(), "gone", "TCS", "INFY"),
    ]) {
      expect(result).toEqual({ ok: false, error: "This watchlist no longer exists." });
    }
  });

  it("does not change the lists it is given", () => {
    const before = lists();
    removeSymbol(before, "a", "SBIN");
    moveSymbol(before, "a", "SBIN", "HDFCBANK");
    expect(before).toEqual(lists());
  });
});

describe("moveSymbol", () => {
  const order = (l: Watchlist[]) => l[0].symbols;

  it("moves a stock down and up to where the target is", () => {
    expect(order(ok(moveSymbol(lists(), "a", "HDFCBANK", "SBIN")).lists)).toEqual([
      "ICICIBANK",
      "SBIN",
      "HDFCBANK",
    ]);
    expect(order(ok(moveSymbol(lists(), "a", "SBIN", "HDFCBANK")).lists)).toEqual([
      "SBIN",
      "HDFCBANK",
      "ICICIBANK",
    ]);
  });

  it("ignores a stock that is no longer in the list", () => {
    expect(order(ok(moveSymbol(lists(), "a", "TCS", "SBIN")).lists)).toEqual(order(lists()));
    expect(order(ok(moveSymbol(lists(), "a", "SBIN", "SBIN")).lists)).toEqual(order(lists()));
  });
});

describe("isWatchlists", () => {
  it("accepts good data, including no lists at all", () => {
    expect(isWatchlists(lists())).toBe(true);
    expect(isWatchlists(defaultWatchlists())).toBe(true);
    expect(isWatchlists([])).toBe(true);
  });

  it.each([
    ["not an array", { a: 1 }],
    ["a list that is not an object", [null]],
    ["empty id", [{ id: "", name: "A", symbols: [] }]],
    ["duplicate ids", [{ id: "a", name: "A", symbols: [] }, { id: "a", name: "B", symbols: [] }]],
    ["empty name", [{ id: "a", name: "", symbols: [] }]],
    ["untrimmed name", [{ id: "a", name: " A", symbols: [] }]],
    ["name too long", [{ id: "a", name: "x".repeat(31), symbols: [] }]],
    ["unknown stock", [{ id: "a", name: "A", symbols: ["FAKE"] }]],
    ["repeated stock", [{ id: "a", name: "A", symbols: ["TCS", "TCS"] }]],
    ["symbols not an array", [{ id: "a", name: "A", symbols: "TCS" }]],
  ])("rejects %s", (_name, value) => {
    expect(isWatchlists(value)).toBe(false);
  });
});
