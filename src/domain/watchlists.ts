import { SYMBOLS, type StockSymbol } from "../market/stocks";

export interface Watchlist {
  id: string;
  name: string;
  symbols: StockSymbol[];
}

export const MAX_NAME_LENGTH = 30;
export const MAX_WATCHLISTS = 20;

export type WatchlistsResult = { ok: true; lists: Watchlist[] } | { ok: false; error: string };

const fail = (error: string): WatchlistsResult => ({ ok: false, error });
const NOT_FOUND = "This watchlist no longer exists.";

/** What a first-time user starts with. The fixed id keeps two new tabs from each making their own. */
export function defaultWatchlists(): Watchlist[] {
  return [{ id: "default", name: "My Watchlist", symbols: ["RELIANCE", "TCS", "INFY", "HDFCBANK"] }];
}

/** Returns an error message, or null if the name can be used. */
export function nameError(lists: readonly Watchlist[], name: string, exceptId?: string): string | null {
  const trimmed = name.trim();
  if (trimmed === "") return "Enter a name.";
  if (trimmed.length > MAX_NAME_LENGTH) return `Use ${MAX_NAME_LENGTH} characters or fewer.`;
  const taken = lists.some(
    (list) => list.id !== exceptId && list.name.toLowerCase() === trimmed.toLowerCase(),
  );
  return taken ? "A watchlist with this name already exists." : null;
}

export function createWatchlist(lists: readonly Watchlist[], id: string, name: string): WatchlistsResult {
  if (lists.length >= MAX_WATCHLISTS) return fail(`You can have up to ${MAX_WATCHLISTS} watchlists.`);
  const error = nameError(lists, name);
  if (error) return fail(error);
  return { ok: true, lists: [...lists, { id, name: name.trim(), symbols: [] }] };
}

export function renameWatchlist(lists: readonly Watchlist[], id: string, name: string): WatchlistsResult {
  if (!lists.some((list) => list.id === id)) return fail(NOT_FOUND);
  const error = nameError(lists, name, id);
  if (error) return fail(error);
  return { ok: true, lists: lists.map((list) => (list.id === id ? { ...list, name: name.trim() } : list)) };
}

export function deleteWatchlist(lists: readonly Watchlist[], id: string): WatchlistsResult {
  if (!lists.some((list) => list.id === id)) return fail(NOT_FOUND);
  return { ok: true, lists: lists.filter((list) => list.id !== id) };
}

function updateSymbols(
  lists: readonly Watchlist[],
  id: string,
  change: (symbols: StockSymbol[]) => StockSymbol[],
): WatchlistsResult {
  if (!lists.some((list) => list.id === id)) return fail(NOT_FOUND);
  return {
    ok: true,
    lists: lists.map((list) => (list.id === id ? { ...list, symbols: change(list.symbols) } : list)),
  };
}

/** Adding a stock that is already there changes nothing. */
export function addSymbol(lists: readonly Watchlist[], id: string, symbol: StockSymbol): WatchlistsResult {
  return updateSymbols(lists, id, (symbols) => (symbols.includes(symbol) ? symbols : [...symbols, symbol]));
}

export function removeSymbol(lists: readonly Watchlist[], id: string, symbol: StockSymbol): WatchlistsResult {
  return updateSymbols(lists, id, (symbols) => symbols.filter((s) => s !== symbol));
}

/** Moves `symbol` to the place `target` is in now. Works on names, so a stale position can't misplace it. */
export function moveSymbol(
  lists: readonly Watchlist[],
  id: string,
  symbol: StockSymbol,
  target: StockSymbol,
): WatchlistsResult {
  return updateSymbols(lists, id, (symbols) => {
    const from = symbols.indexOf(symbol);
    const to = symbols.indexOf(target);
    if (from === -1 || to === -1 || from === to) return symbols;
    const next = [...symbols];
    next.splice(from, 1);
    next.splice(to, 0, symbol);
    return next;
  });
}

/** Checks data read from localStorage, which anyone can edit or corrupt. */
export function isWatchlists(value: unknown): value is Watchlist[] {
  if (!Array.isArray(value) || value.length > MAX_WATCHLISTS) return false;
  const ids = new Set<unknown>();
  return value.every((list) => {
    if (typeof list !== "object" || list === null) return false;
    const { id, name, symbols } = list as Record<string, unknown>;
    if (typeof id !== "string" || id === "" || ids.has(id)) return false;
    ids.add(id);
    return (
      typeof name === "string" &&
      name.trim() === name &&
      name.length > 0 &&
      name.length <= MAX_NAME_LENGTH &&
      Array.isArray(symbols) &&
      symbols.every((s) => (SYMBOLS as readonly unknown[]).includes(s)) &&
      new Set(symbols).size === symbols.length
    );
  });
}
