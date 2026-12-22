"use client";

import { useTicketStore } from "@/features/ticket/ticketStore";
import type { Side } from "@/domain/portfolio";
import type { StockSymbol } from "@/market/stocks";
import { ChangeCell, ChangePercentCell, LtpCell } from "@/components/price/PriceCells";

export function MarketRow({ symbol }: { symbol: StockSymbol }) {
  const openTicket = useTicketStore((s) => s.open);

  function tradeButton(side: Side, label: string, color: string) {
    return (
      <button
        type="button"
        aria-label={`${label} ${symbol}`}
        onClick={(event) => {
          event.stopPropagation(); // don't also trigger the row click
          openTicket(symbol, side);
        }}
        className={`rounded px-2 py-1 text-xs font-semibold text-white ${color}`}
      >
        {side === "BUY" ? "B" : "S"}
      </button>
    );
  }

  return (
    <tr
      onClick={() => openTicket(symbol)}
      className="cursor-pointer border-t border-zinc-200 hover:bg-zinc-50"
    >
      <th scope="row" className="px-4 py-2 text-left font-medium">
        {symbol}
      </th>
      <LtpCell symbol={symbol} />
      <ChangeCell symbol={symbol} />
      <ChangePercentCell symbol={symbol} />
      <td className="px-4 py-2">
        <div className="flex justify-end gap-1">
          {tradeButton("BUY", "Buy", "bg-green-700")}
          {tradeButton("SELL", "Sell", "bg-red-700")}
        </div>
      </td>
    </tr>
  );
}
