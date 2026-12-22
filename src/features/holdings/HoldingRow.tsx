"use client";

import { LtpCell } from "@/components/price/PriceCells";
import { formatPaise } from "@/domain/money";
import { averageCost, type Holding } from "@/domain/portfolio";
import { useTicketStore } from "@/features/ticket/ticketStore";
import { PnlCell, PnlPercentCell, ValueCell } from "./HoldingCells";

export function HoldingRow({ holding }: { holding: Holding }) {
  const openTicket = useTicketStore((s) => s.open);
  const { symbol } = holding;

  return (
    <tr
      onClick={() => openTicket(symbol)}
      className="cursor-pointer border-t border-zinc-200 hover:bg-zinc-50"
    >
      <th scope="row" className="px-4 py-2 text-left">
        {/* A real button, so the row can also be opened from the keyboard. */}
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
      <td className="px-4 py-2 text-right">{holding.quantity}</td>
      <td className="px-4 py-2 text-right">{formatPaise(averageCost(holding))}</td>
      <LtpCell symbol={symbol} />
      <ValueCell holding={holding} />
      <PnlCell holding={holding} />
      <PnlPercentCell holding={holding} />
    </tr>
  );
}
