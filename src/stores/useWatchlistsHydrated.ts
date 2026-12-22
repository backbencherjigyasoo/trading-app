import { useHydrated } from "./useHydrated";
import { useWatchlistStore } from "./watchlistStore";

export function useWatchlistsHydrated(): boolean {
  return useHydrated(useWatchlistStore);
}
