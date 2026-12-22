import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import {
  addSymbol,
  createWatchlist,
  defaultWatchlists,
  deleteWatchlist,
  isWatchlists,
  moveSymbol,
  removeSymbol,
  renameWatchlist,
  type Watchlist,
  type WatchlistsResult,
} from "@/domain/watchlists";
import type { StockSymbol } from "@/market/stocks";
import { safeJSONStorage } from "./safeStorage";

export const WATCHLIST_STORAGE_KEY = "watchlists";

type Outcome = { ok: true } | { ok: false; error: string };

interface WatchlistState {
  lists: Watchlist[];
  /** Returns the new list's id, so the screen can switch to it. */
  createList: (name: string) => { ok: true; id: string } | { ok: false; error: string };
  renameList: (id: string, name: string) => Outcome;
  deleteList: (id: string) => Outcome;
  addStock: (id: string, symbol: StockSymbol) => Outcome;
  removeStock: (id: string, symbol: StockSymbol) => Outcome;
  /** Moves `symbol` to where `target` is. */
  moveStock: (id: string, symbol: StockSymbol, target: StockSymbol) => Outcome;
}

/** The user's watchlists. Saved in localStorage and shared between tabs. */
export const useWatchlistStore = create<WatchlistState>()(
  devtools(
    persist(
      (set, get) => {
        // Another tab may have changed the lists since this tab last looked, so build on the latest.
        function apply(change: (lists: Watchlist[]) => WatchlistsResult): Outcome {
          useWatchlistStore.persist.rehydrate();
          const result = change(get().lists);
          if (!result.ok) return result;
          set({ lists: result.lists });
          return { ok: true };
        }

        return {
          lists: defaultWatchlists(),

          createList: (name) => {
            const id = crypto.randomUUID();
            const outcome = apply((lists) => createWatchlist(lists, id, name));
            return outcome.ok ? { ok: true, id } : outcome;
          },
          renameList: (id, name) => apply((lists) => renameWatchlist(lists, id, name)),
          deleteList: (id) => apply((lists) => deleteWatchlist(lists, id)),
          addStock: (id, symbol) => apply((lists) => addSymbol(lists, id, symbol)),
          removeStock: (id, symbol) => apply((lists) => removeSymbol(lists, id, symbol)),
          moveStock: (id, symbol, target) => apply((lists) => moveSymbol(lists, id, symbol, target)),
        };
      },
      {
        name: WATCHLIST_STORAGE_KEY,
        storage: safeJSONStorage(),
        version: 1,
        skipHydration: true,
        partialize: ({ lists }) => ({ lists }),
        // Ignore saved data that is missing or damaged, instead of crashing on it.
        merge: (saved, current) => {
          const lists = (saved as { lists?: unknown } | null)?.lists;
          return isWatchlists(lists) ? { ...current, lists } : current;
        },
      },
    ),
    { name: "watchlists", enabled: process.env.NODE_ENV === "development" },
  ),
);
