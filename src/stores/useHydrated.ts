import { useSyncExternalStore } from "react";

interface PersistedStore {
  persist: {
    onFinishHydration: (listener: () => void) => () => void;
    hasHydrated: () => boolean;
  };
}

/** False until the store's saved data has been loaded, so screens don't flash starting values. */
export function useHydrated(store: PersistedStore): boolean {
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
    () => false,
  );
}
