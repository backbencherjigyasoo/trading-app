"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChangeCell, ChangePercentCell, LtpCell } from "@/components/price/PriceCells";
import { useTicketStore } from "@/features/ticket/ticketStore";
import type { StockSymbol } from "@/market/stocks";

interface Props {
  symbol: StockSymbol;
  onRemove: (symbol: StockSymbol) => void;
}

export function WatchlistRow({ symbol, onRemove }: Props) {
  const openTicket = useTicketStore((s) => s.open);
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: symbol });

  return (
    <tr
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: "relative",
        zIndex: isDragging ? 1 : undefined,
      }}
      onClick={() => openTicket(symbol)}
      className={`cursor-pointer border-t border-zinc-200 ${isDragging ? "bg-zinc-100 shadow" : "bg-white hover:bg-zinc-50"}`}
    >
      <td className="w-10 px-2 py-2">
        {/* The handle is the only part that starts a drag, so clicking the row still opens the ticket.
            It is a real button: Space picks it up, arrow keys move it, Space drops it. */}
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          onClick={(event) => event.stopPropagation()}
          aria-label={`Reorder ${symbol}`}
          className="cursor-grab touch-none rounded px-2 py-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 active:cursor-grabbing"
        >
          ⠿
        </button>
      </td>
      <th scope="row" className="px-2 py-2 text-left">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openTicket(symbol);
          }}
          className="font-medium hover:underline"
        >
          {symbol}
        </button>
      </th>
      <LtpCell symbol={symbol} />
      <ChangeCell symbol={symbol} />
      <ChangePercentCell symbol={symbol} />
      <td className="w-10 px-2 py-2 text-right">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onRemove(symbol);
          }}
          aria-label={`Remove ${symbol}`}
          className="rounded px-2 py-1 text-zinc-400 hover:bg-zinc-100 hover:text-red-700"
        >
          ✕
        </button>
      </td>
    </tr>
  );
}
