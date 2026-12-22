"use client";

import { useEffect, useRef } from "react";
import { SYMBOLS, type StockSymbol } from "@/market/stocks";

interface Props {
  open: boolean;
  listName: string;
  /** Stocks already in the list. */
  added: readonly StockSymbol[];
  onAdd: (symbol: StockSymbol) => void;
  onClose: () => void;
}

/** Lists all 10 stocks. A modal dialog, so Escape and focus handling come from the browser. */
export function StockPicker({ open, listName, added, onAdd, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="picker-title"
      className="m-auto w-full max-w-sm rounded border border-zinc-200 p-0 shadow-xl backdrop:bg-black/30"
    >
      {open && (
        <div className="p-5">
          <h2 id="picker-title" className="text-lg font-semibold">
            Add stocks to {listName}
          </h2>
          <ul className="mt-3 divide-y divide-zinc-200 rounded border border-zinc-200">
            {SYMBOLS.map((symbol) => {
              const isAdded = added.includes(symbol);
              return (
                <li key={symbol} className="flex items-center justify-between px-3 py-2 text-sm">
                  <span className="font-medium">{symbol}</span>
                  <button
                    type="button"
                    disabled={isAdded}
                    onClick={() => onAdd(symbol)}
                    aria-label={isAdded ? `${symbol} is already added` : `Add ${symbol}`}
                    className="rounded border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-50 disabled:border-transparent disabled:text-green-700"
                  >
                    {isAdded ? "Added ✓" : "Add"}
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="mt-4 w-full rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
          >
            Done
          </button>
        </div>
      )}
    </dialog>
  );
}
