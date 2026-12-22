"use client";

import { useEffect } from "react";
import { ALERT_STORAGE_KEY, useAlertStore } from "./alertStore";
import { PORTFOLIO_STORAGE_KEY, usePortfolioStore } from "./portfolioStore";
import { WATCHLIST_STORAGE_KEY, useWatchlistStore } from "./watchlistStore";

const SYNCED_STORES = [
  { key: PORTFOLIO_STORAGE_KEY, store: usePortfolioStore },
  { key: WATCHLIST_STORAGE_KEY, store: useWatchlistStore },
  { key: ALERT_STORAGE_KEY, store: useAlertStore },
];

/** Loads saved data after the first render, and picks up changes made in other tabs. */
export function StoreSync() {
  useEffect(() => {
    for (const { store } of SYNCED_STORES) store.persist.rehydrate();

    // "storage" fires only in the tabs that did not make the change.
    function onStorage(event: StorageEvent) {
      for (const { key, store } of SYNCED_STORES) {
        if (event.key === key) store.persist.rehydrate();
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
