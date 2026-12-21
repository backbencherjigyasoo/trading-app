"use client";

import { useEffect, useRef } from "react";
import {
  formatPaise,
  formatSignedPaise,
  formatSignedPercent,
  percentChange,
} from "@/domain/money";
import { usePriceStore } from "@/market/priceStore";
import type { StockSymbol } from "@/market/stocks";

// Each cell subscribes to its own value, so only changed cells re-render.

const UP_FLASH = "rgb(34 197 94 / 0.35)";
const DOWN_FLASH = "rgb(239 68 68 / 0.35)";

function changeColor(change: number) {
  if (change > 0) return "text-green-700";
  if (change < 0) return "text-red-700";
  return "text-zinc-600";
}

export function LtpCell({ symbol }: { symbol: StockSymbol }) {
  const ltp = usePriceStore((s) => s.quotes[symbol].ltp);
  const cellRef = useRef<HTMLTableCellElement>(null);
  const previous = useRef(ltp);

  useEffect(() => {
    if (ltp === previous.current) return;
    const color = ltp > previous.current ? UP_FLASH : DOWN_FLASH;
    previous.current = ltp;
    cellRef.current?.animate(
      [{ backgroundColor: color }, { backgroundColor: "transparent" }],
      500,
    );
  }, [ltp]);

  return (
    <td ref={cellRef} className="px-4 py-2 text-right">
      {formatPaise(ltp)}
    </td>
  );
}

export function ChangeCell({ symbol }: { symbol: StockSymbol }) {
  const change = usePriceStore(
    (s) => s.quotes[symbol].ltp - s.quotes[symbol].prevClose,
  );

  return (
    <td className={`px-4 py-2 text-right ${changeColor(change)}`}>
      {formatSignedPaise(change)}
    </td>
  );
}

export function ChangePercentCell({ symbol }: { symbol: StockSymbol }) {
  const percent = usePriceStore((s) =>
    percentChange(s.quotes[symbol].ltp, s.quotes[symbol].prevClose),
  );

  return (
    <td className={`px-4 py-2 text-right ${changeColor(percent)}`}>
      {formatSignedPercent(percent)}
    </td>
  );
}
