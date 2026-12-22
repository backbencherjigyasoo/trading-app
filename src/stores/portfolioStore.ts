import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { placeOrder as executeOrder, type OrderResult } from "@/domain/placeOrder";
import { createPortfolio, type Portfolio, type Side } from "@/domain/portfolio";
import { usePriceStore } from "@/market/priceStore";
import type { StockSymbol } from "@/market/stocks";
import { safeJSONStorage } from "./safeStorage";
import { isPortfolio } from "./validatePortfolio";

export const PORTFOLIO_STORAGE_KEY = "portfolio";

export interface PlaceOrderInput {
  /** Created once per ticket, so a double click can't place two orders. */
  id: string;
  symbol: StockSymbol;
  side: Side;
  quantity: number;
}

interface PortfolioState extends Portfolio {
  placeOrder: (input: PlaceOrderInput) => OrderResult;
  reset: () => void;
}

/** Wallet, holdings and order history. Saved in localStorage and shared between tabs. */
export const usePortfolioStore = create<PortfolioState>()(
  devtools(
    persist(
      (set, get) => ({
        ...createPortfolio(),

        placeOrder: (input) => {
          // Another tab may have changed the wallet since this tab last looked.
          usePortfolioStore.persist.rehydrate();

          // Executes at the LTP at this exact moment, not what was last rendered.
          const ltp = usePriceStore.getState().quotes[input.symbol].ltp;
          const { balance, holdings, orders } = get();
          const result = executeOrder(
            { balance, holdings, orders },
            { ...input, ltp, now: Date.now() },
          );
          if (result.ok) set(result.portfolio);
          return result;
        },

        reset: () => set(createPortfolio()),
      }),
      {
        name: PORTFOLIO_STORAGE_KEY,
        storage: safeJSONStorage(),
        version: 1,
        skipHydration: true,
        partialize: ({ balance, holdings, orders }) => ({ balance, holdings, orders }),
        // Ignore saved data that is missing or damaged, instead of crashing on it.
        merge: (saved, current) => (isPortfolio(saved) ? { ...current, ...saved } : current),
      },
    ),
    { name: "portfolio", enabled: process.env.NODE_ENV === "development" },
  ),
);
