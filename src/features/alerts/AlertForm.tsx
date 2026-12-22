"use client";

import { useState } from "react";
import { formatPaise } from "@/domain/money";
import type { Direction } from "@/domain/alerts";
import { usePriceStore } from "@/market/priceStore";
import { SYMBOLS, type StockSymbol } from "@/market/stocks";
import { useAlertStore } from "@/stores/alertStore";

const fieldClass = "rounded border border-zinc-300 bg-white px-3 py-2 text-sm";

export function AlertForm() {
  const create = useAlertStore((s) => s.create);
  const [symbol, setSymbol] = useState<StockSymbol>(SYMBOLS[0]);
  const [direction, setDirection] = useState<Direction>("above");
  const [targetText, setTargetText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const ltp = usePriceStore((s) => s.quotes[symbol].ltp);
  const ready = usePriceStore((s) => s.ready);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = create({ symbol, direction, targetText });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setTargetText("");
    setError(null);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded border border-zinc-200 p-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="alert-symbol" className="mb-1 block text-xs text-zinc-600">
            Stock
          </label>
          <select
            id="alert-symbol"
            value={symbol}
            onChange={(event) => {
              setSymbol(event.target.value as StockSymbol);
              setError(null);
            }}
            className={fieldClass}
          >
            {SYMBOLS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="alert-direction" className="mb-1 block text-xs text-zinc-600">
            Alert me when the price goes
          </label>
          <select
            id="alert-direction"
            value={direction}
            onChange={(event) => {
              setDirection(event.target.value as Direction);
              setError(null);
            }}
            className={fieldClass}
          >
            <option value="above">above</option>
            <option value="below">below</option>
          </select>
        </div>

        <div>
          <label htmlFor="alert-target" className="mb-1 block text-xs text-zinc-600">
            Target price (₹)
          </label>
          <input
            id="alert-target"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={targetText}
            onChange={(event) => {
              setTargetText(event.target.value);
              setError(null);
            }}
            aria-invalid={error !== null}
            aria-describedby="alert-error"
            placeholder="e.g. 3150.50"
            className={`w-36 tabular-nums ${fieldClass} ${error ? "border-red-600" : ""}`}
          />
        </div>

        <button type="submit" className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white">
          Create alert
        </button>
      </div>

      <p className="mt-2 text-sm tabular-nums text-zinc-600">
        {symbol} is now {ready ? formatPaise(ltp) : "—"}
      </p>
      <p id="alert-error" role="alert" className="mt-1 min-h-5 text-sm text-red-700">
        {error}
      </p>
    </form>
  );
}
