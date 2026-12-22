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

const NOT_READY = "—";

export function LtpCell({ symbol }: { symbol: StockSymbol }) {
  const ltp = usePriceStore((s) => s.quotes[symbol].ltp);
  const ready = usePriceStore((s) => s.ready);
  const cellRef = useRef<HTMLTableCellElement>(null);
  const previous = useRef(ltp);

  useEffect(() => {
    if (ltp === previous.current) return;
    const direction = ltp > previous.current ? UP_FLASH : DOWN_FLASH;
    previous.current = ltp;
    // Loading saved prices after a reload is not a price move, so there is nothing to flash.
    if (usePriceStore.getState().source === "load") return;
    cellRef.current?.animate(
      [{ backgroundColor: direction }, { backgroundColor: "transparent" }],
      500,
    );
  }, [ltp]);

  return (
    <td ref={cellRef} className="px-4 py-2 text-right">
      {ready ? formatPaise(ltp) : NOT_READY}
    </td>
  );
}

export function ChangeCell({ symbol }: { symbol: StockSymbol }) {
  const change = usePriceStore(
    (s) => s.quotes[symbol].ltp - s.quotes[symbol].prevClose,
  );
  const ready = usePriceStore((s) => s.ready);

  return (
    <td className={`px-4 py-2 text-right ${ready ? changeColor(change) : "text-zinc-600"}`}>
      {ready ? formatSignedPaise(change) : NOT_READY}
    </td>
  );
}

export function ChangePercentCell({ symbol }: { symbol: StockSymbol }) {
  const percent = usePriceStore((s) =>
    percentChange(s.quotes[symbol].ltp, s.quotes[symbol].prevClose),
  );
  const ready = usePriceStore((s) => s.ready);

  return (
    <td className={`px-4 py-2 text-right ${ready ? changeColor(percent) : "text-zinc-600"}`}>
      {ready ? formatSignedPercent(percent) : NOT_READY}
    </td>
  );
}
