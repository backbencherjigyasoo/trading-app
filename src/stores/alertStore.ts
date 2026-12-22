import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import {
  createAlert,
  deleteAlert,
  isAlerts,
  markTriggered,
  triggeredBy,
  type Alert,
  type Direction,
} from "@/domain/alerts";
import { usePriceStore } from "@/market/priceStore";
import type { Quote } from "@/market/quote";
import type { StockSymbol } from "@/market/stocks";
import { safeJSONStorage } from "./safeStorage";

export const ALERT_STORAGE_KEY = "alerts";

interface NewAlertInput {
  symbol: StockSymbol;
  direction: Direction;
  targetText: string;
}

interface AlertState {
  alerts: Alert[];
  create: (input: NewAlertInput) => { ok: true } | { ok: false; error: string };
  remove: (id: string) => void;
  /**
   * Checks one price tick. Marks the alerts it reaches as triggered, and returns them
   * so the caller can notify. An alert is returned once only, however long the price stays past it.
   */
  processTick: (tick: Pick<Quote, "symbol" | "ltp">) => Alert[];
}

/** Price alerts. Saved in localStorage and shared between tabs. */
export const useAlertStore = create<AlertState>()(
  devtools(
    persist(
      (set, get) => ({
        alerts: [],

        create: (input) => {
          const { ready, quotes } = usePriceStore.getState();
          if (!ready) return { ok: false, error: "Prices are still loading. Try again in a moment." };

          // Another tab may have changed the alerts since this tab last looked.
          useAlertStore.persist.rehydrate();
          const result = createAlert(get().alerts, {
            ...input,
            id: crypto.randomUUID(),
            ltp: quotes[input.symbol].ltp,
            now: Date.now(),
          });
          if (!result.ok) return result;
          set({ alerts: result.alerts });
          return { ok: true };
        },

        remove: (id) => {
          useAlertStore.persist.rehydrate();
          set({ alerts: deleteAlert(get().alerts, id) });
        },

        processTick: (tick) => {
          // Runs for every tick, so the common case (nothing reached) must stay cheap.
          if (triggeredBy(get().alerts, tick).length === 0) return [];

          // Before firing, look again at what is saved: another tab may have already
          // fired these alerts, or the user may have deleted them there.
          useAlertStore.persist.rehydrate();
          const due = triggeredBy(get().alerts, tick);
          if (due.length === 0) return [];

          set({
            alerts: markTriggered(
              get().alerts,
              due.map((alert) => alert.id),
              tick.ltp,
              Date.now(),
            ),
          });
          return due;
        },
      }),
      {
        name: ALERT_STORAGE_KEY,
        version: 1,
        skipHydration: true,
        storage: safeJSONStorage(),
        partialize: ({ alerts }) => ({ alerts }),
        // Ignore saved data that is missing or damaged, instead of crashing on it.
        merge: (saved, current) => {
          const alerts = (saved as { alerts?: unknown } | null)?.alerts;
          return isAlerts(alerts) ? { ...current, alerts } : current;
        },
      },
    ),
    { name: "alerts", enabled: process.env.NODE_ENV === "development" },
  ),
);
