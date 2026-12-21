import { create } from "zustand";
import { initialQuotes, type Quote, type Quotes } from "./quote";

interface PriceState {
  quotes: Quotes;
  applyTicks: (ticks: Quote[]) => void;
}

/** Latest quote per stock. Unchanged quotes keep their identity, so their rows don't re-render. */
export const usePriceStore = create<PriceState>()((set) => ({
  quotes: initialQuotes(),
  applyTicks: (ticks) =>
    set((state) => {
      const quotes = { ...state.quotes };
      for (const tick of ticks) quotes[tick.symbol] = tick;
      return { quotes };
    }),
}));
