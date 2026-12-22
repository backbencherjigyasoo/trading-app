"use client";

import { toneClass } from "@/components/price/tone";
import { summarize } from "@/domain/holdings";
import {
  formatPaise,
  formatSignedPaise,
  formatSignedPercent,
  percentChange,
} from "@/domain/money";
import { usePriceStore } from "@/market/priceStore";
import { usePortfolioStore } from "@/stores/portfolioStore";
import { usePortfolioHydrated } from "@/stores/usePortfolioHydrated";

export function HoldingsSummary() {
  const holdings = usePortfolioStore((s) => s.holdings);
  // Until saved holdings and prices are loaded, any total would be made up, so show "—".
  const hydrated = usePortfolioHydrated();
  const ready = usePriceStore((s) => s.ready) && hydrated;
  // Totals come from the same prices and the same per-holding sums as the rows.
  const currentValue = usePriceStore(
    (s) => summarize(holdings, (symbol) => s.quotes[symbol].ltp).currentValue,
  );
  const invested = summarize(holdings, () => 0).invested;
  const pnl = currentValue - invested;

  const tiles = [
    { label: "Total invested", value: hydrated ? formatPaise(invested) : "—", tone: "" },
    { label: "Current value", value: ready ? formatPaise(currentValue) : "—", tone: "" },
    {
      label: "Total P&L",
      value: ready
        ? `${formatSignedPaise(pnl)} (${formatSignedPercent(percentChange(currentValue, invested))})`
        : "—",
      tone: ready ? toneClass(pnl) : "",
    },
  ];

  return (
    <dl className="mb-4 grid gap-3 sm:grid-cols-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded border border-zinc-200 px-4 py-3">
          <dt className="text-xs text-zinc-600">{tile.label}</dt>
          <dd className={`mt-1 text-lg font-semibold tabular-nums ${tile.tone}`}>{tile.value}</dd>
        </div>
      ))}
    </dl>
  );
}
