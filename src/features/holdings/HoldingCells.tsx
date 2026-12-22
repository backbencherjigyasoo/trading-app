"use client";

import { toneClass } from "@/components/price/tone";
import {
  formatPaise,
  formatSignedPaise,
  formatSignedPercent,
  percentChange,
} from "@/domain/money";
import { currentValue, profitAndLoss } from "@/domain/holdings";
import type { Holding } from "@/domain/portfolio";
import { usePriceStore } from "@/market/priceStore";

// Like the market cells, each one subscribes to its own number, so a tick
// re-renders only the cells whose value actually changed.

const NOT_READY = "—";

export function ValueCell({ holding }: { holding: Holding }) {
  const value = usePriceStore((s) => currentValue(holding, s.quotes[holding.symbol].ltp));
  const ready = usePriceStore((s) => s.ready);
  return <td className="px-4 py-2 text-right">{ready ? formatPaise(value) : NOT_READY}</td>;
}

export function PnlCell({ holding }: { holding: Holding }) {
  const pnl = usePriceStore((s) => profitAndLoss(holding, s.quotes[holding.symbol].ltp));
  const ready = usePriceStore((s) => s.ready);
  return (
    <td className={`px-4 py-2 text-right ${ready ? toneClass(pnl) : "text-zinc-600"}`}>
      {ready ? formatSignedPaise(pnl) : NOT_READY}
    </td>
  );
}

export function PnlPercentCell({ holding }: { holding: Holding }) {
  const percent = usePriceStore((s) =>
    percentChange(currentValue(holding, s.quotes[holding.symbol].ltp), holding.totalCost),
  );
  const ready = usePriceStore((s) => s.ready);
  return (
    <td className={`px-4 py-2 text-right ${ready ? toneClass(percent) : "text-zinc-600"}`}>
      {ready ? formatSignedPercent(percent) : NOT_READY}
    </td>
  );
}
