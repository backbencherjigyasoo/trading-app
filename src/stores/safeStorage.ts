import type { PersistStorage, StorageValue } from "zustand/middleware";

/**
 * localStorage for zustand's persist, which treats unreadable saved data as "nothing saved".
 * With zustand's own JSON storage, a damaged value makes loading fail, and the store then
 * never reports that it finished loading, so screens wait forever.
 */
export function safeJSONStorage<S>(): PersistStorage<S> {
  return {
    getItem: (name) => {
      try {
        const raw = window.localStorage.getItem(name);
        return raw === null ? null : (JSON.parse(raw) as StorageValue<S>);
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        window.localStorage.setItem(name, JSON.stringify(value));
      } catch {
        // Storage may be full or blocked. The app keeps working, it just won't remember.
      }
    },
    removeItem: (name) => {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Nothing to remove if storage is unavailable.
      }
    },
  };
}
