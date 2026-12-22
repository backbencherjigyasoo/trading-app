import { create } from "zustand";
import { initialQuotes, type Quote, type Quotes } from "./quote";

interface PriceState {
  quotes: Quotes;
  /** False until the saved prices are loaded. Until then the screen shows "—", not stale prices. */
  ready: boolean;
  /** Why the quotes last changed. A "load" is not a price move, so cells don't flash for it. */
  source: "load" | "tick";
  applyTicks: (ticks: Quote[]) => void;
  /** Puts back the prices saved before a reload. */
  loadQuotes: (quotes: Quote[]) => void;
}

function withQuotes(current: Quotes, changed: Quote[]): Quotes {
  const quotes = { ...current };
  for (const quote of changed) quotes[quote.symbol] = quote;
  return quotes;
}

/** Latest quote per stock. Unchanged quotes keep their identity, so their rows don't re-render. */
export const usePriceStore = create<PriceState>()((set) => ({
  quotes: initialQuotes(),
  ready: false,
  source: "tick",
  applyTicks: (ticks) =>
    set((state) => ({ quotes: withQuotes(state.quotes, ticks), source: "tick" })),
  loadQuotes: (quotes) =>
    set((state) => ({
      quotes: withQuotes(state.quotes, quotes),
      ready: true,
      source: "load",
    })),
}));
