"use client";

import { useEffect } from "react";
import { PORTFOLIO_STORAGE_KEY, usePortfolioStore } from "./portfolioStore";

/** Loads saved data after the first render, and picks up changes made in other tabs. */
export function StoreSync() {
  useEffect(() => {
    usePortfolioStore.persist.rehydrate();

    // "storage" fires only in the tabs that did not make the change.
    function onStorage(event: StorageEvent) {
      if (event.key === PORTFOLIO_STORAGE_KEY) usePortfolioStore.persist.rehydrate();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
