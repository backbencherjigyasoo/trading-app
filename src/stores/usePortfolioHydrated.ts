import { usePortfolioStore } from "./portfolioStore";
import { useHydrated } from "./useHydrated";

export function usePortfolioHydrated(): boolean {
  return useHydrated(usePortfolioStore);
}
