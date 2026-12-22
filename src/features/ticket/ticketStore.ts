import { create } from "zustand";
import type { Side } from "@/domain/portfolio";
import type { StockSymbol } from "@/market/stocks";

interface TicketTarget {
  symbol: StockSymbol;
  side: Side;
  /** New for every opening, so each ticket can place at most one order. */
  requestId: string;
}

interface TicketState {
  target: TicketTarget | null;
  open: (symbol: StockSymbol, side?: Side) => void;
  close: () => void;
}

/** Which stock the Buy/Sell ticket is open for. Any screen can open it. */
export const useTicketStore = create<TicketState>()((set) => ({
  target: null,
  open: (symbol, side = "BUY") =>
    set({ target: { symbol, side, requestId: crypto.randomUUID() } }),
  close: () => set({ target: null }),
}));
