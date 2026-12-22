import { useSyncExternalStore } from "react";
import { usePortfolioStore } from "./portfolioStore";

/** False until saved data has been loaded, so screens don't flash the starting balance. */
export function usePortfolioHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => usePortfolioStore.persist.onFinishHydration(onChange),
    () => usePortfolioStore.persist.hasHydrated(),
    () => false,
  );
}
