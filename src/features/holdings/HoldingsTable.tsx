"use client";

import Link from "next/link";
import { useState } from "react";
import {
  defaultDirection,
  sortHoldings,
  type SortDirection,
  type SortKey,
} from "@/domain/holdings";
import { usePriceStore } from "@/market/priceStore";
import { usePortfolioStore } from "@/stores/portfolioStore";
import { usePortfolioHydrated } from "@/stores/usePortfolioHydrated";
import { HoldingRow } from "./HoldingRow";

interface Sort {
  key: SortKey;
  direction: SortDirection;
}

const DEFAULT_SORT: Sort = { key: "pnl", direction: "desc" };

function SortableHeader({
  label,
  sortKey,
  sort,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  sort: Sort;
  onSort: (key: SortKey) => void;
}) {
  const active = sort.key === sortKey;
  const ariaSort = active ? (sort.direction === "asc" ? "ascending" : "descending") : "none";
  return (
    <th scope="col" aria-sort={ariaSort} className="px-4 py-2 text-right font-medium">
      <button type="button" onClick={() => onSort(sortKey)} className="hover:underline">
        {label}
        <span aria-hidden className="ml-1 inline-block w-3 text-xs">
          {active ? (sort.direction === "asc" ? "▲" : "▼") : ""}
        </span>
      </button>
    </th>
  );
}

export function HoldingsTable() {
  const holdings = usePortfolioStore((s) => s.holdings);
  const hydrated = usePortfolioHydrated();
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);

  // Subscribes to the row order only, as text. A tick that keeps the order the same
  // gives the same text, so this component (and the list) does not re-render.
  const order = usePriceStore((s) =>
    sortHoldings(holdings, (symbol) => s.quotes[symbol].ltp, sort.key, sort.direction)
      .map((h) => h.symbol)
      .join(","),
  );

  function changeSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: defaultDirection(key) },
    );
  }

  if (!hydrated) return <p className="text-sm text-zinc-500">Loading holdings…</p>;

  if (holdings.length === 0) {
    return (
      <p className="rounded border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600">
        You don&apos;t hold any stocks yet. Buy one from the{" "}
        <Link href="/market" className="underline">
          market
        </Link>
        .
      </p>
    );
  }

  const rows = order.split(",").map((symbol) => holdings.find((h) => h.symbol === symbol)!);

  return (
    <div className="overflow-x-auto rounded border border-zinc-200">
      <table className="w-full text-sm tabular-nums whitespace-nowrap">
        <thead className="bg-zinc-50 text-zinc-600">
          <tr>
            <th
              scope="col"
              aria-sort={sort.key === "symbol" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
              className="px-4 py-2 text-left font-medium"
            >
              <button type="button" onClick={() => changeSort("symbol")} className="hover:underline">
                Symbol
                <span aria-hidden className="ml-1 inline-block w-3 text-xs">
                  {sort.key === "symbol" ? (sort.direction === "asc" ? "▲" : "▼") : ""}
                </span>
              </button>
            </th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Qty</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Avg cost</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">LTP</th>
            <SortableHeader label="Current value" sortKey="value" sort={sort} onSort={changeSort} />
            <SortableHeader label="P&L" sortKey="pnl" sort={sort} onSort={changeSort} />
            <th scope="col" className="px-4 py-2 text-right font-medium">P&L %</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((holding) => (
            <HoldingRow key={holding.symbol} holding={holding} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
