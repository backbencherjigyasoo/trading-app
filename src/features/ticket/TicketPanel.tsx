"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { formatPaise, formatSignedPaise } from "@/domain/money";
import { placeOrder as checkOrder } from "@/domain/placeOrder";
import type { Side } from "@/domain/portfolio";
import { usePriceStore } from "@/market/priceStore";
import type { StockSymbol } from "@/market/stocks";
import { usePortfolioStore } from "@/stores/portfolioStore";
import { usePortfolioHydrated } from "@/stores/usePortfolioHydrated";
import { parseQuantity } from "./parseQuantity";
import { useTicketStore } from "./ticketStore";

interface Props {
  symbol: StockSymbol;
  initialSide: Side;
  requestId: string;
}

export function TicketPanel({ symbol, initialSide, requestId }: Props) {
  const router = useRouter();
  const closeTicket = useTicketStore((s) => s.close);
  const placeOrder = usePortfolioStore((s) => s.placeOrder);
  const hydrated = usePortfolioHydrated();

  const [side, setSide] = useState<Side>(initialSide);
  const [quantityText, setQuantityText] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitting = useRef(false);

  const ltp = usePriceStore((s) => s.quotes[symbol].ltp);
  const prevClose = usePriceStore((s) => s.quotes[symbol].prevClose);
  const balance = usePortfolioStore((s) => s.balance);
  const holdings = usePortfolioStore((s) => s.holdings);
  const orders = usePortfolioStore((s) => s.orders);

  const held = holdings.find((h) => h.symbol === symbol)?.quantity ?? 0;
  const quantity = parseQuantity(quantityText);
  const hasInput = quantityText.trim() !== "";

  // Runs the same rules as the real order, without saving anything.
  const check = hasInput
    ? checkOrder(
        { balance, holdings, orders },
        { id: "preview", symbol, side, quantity, ltp, now: 0 },
      )
    : null;
  const inputError = check && !check.ok ? check.error : null;
  const orderValue = Number.isInteger(quantity) && quantity > 0 ? quantity * ltp : null;
  const error = submitError ?? inputError;
  const canSubmit = hydrated && check?.ok === true;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting.current || !canSubmit) return;
    submitting.current = true; // blocks a second click before React re-renders

    // The store re-reads the price now, so a tick since the last render is fine.
    const result = placeOrder({ id: requestId, symbol, side, quantity });
    if (!result.ok) {
      setSubmitError(result.error);
      submitting.current = false;
      return;
    }
    closeTicket();
    router.push(`/orders/${result.order.id}`);
  }

  const change = ltp - prevClose;
  const isBuy = side === "BUY";

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col gap-5 p-5">
      <header className="flex items-start justify-between">
        <div>
          <h2 id="ticket-title" className="text-lg font-semibold">
            {symbol}
          </h2>
          <p className="text-sm tabular-nums text-zinc-600">
            <span className="font-medium text-zinc-900">{formatPaise(ltp)}</span>{" "}
            <span className={change >= 0 ? "text-green-700" : "text-red-700"}>
              {formatSignedPaise(change)}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={closeTicket}
          aria-label="Close ticket"
          className="rounded px-2 py-1 text-zinc-500 hover:bg-zinc-100"
        >
          ✕
        </button>
      </header>

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Order side">
        {(["BUY", "SELL"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={side === option}
            onClick={() => {
              setSide(option);
              setSubmitError(null);
            }}
            className={`rounded border px-3 py-2 text-sm font-medium ${
              side === option
                ? option === "BUY"
                  ? "border-green-700 bg-green-700 text-white"
                  : "border-red-700 bg-red-700 text-white"
                : "border-zinc-300 text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            {option === "BUY" ? "Buy" : "Sell"}
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="ticket-quantity" className="mb-1 block text-sm font-medium">
          Quantity
        </label>
        <input
          id="ticket-quantity"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={quantityText}
          onChange={(event) => {
            setQuantityText(event.target.value);
            setSubmitError(null);
          }}
          aria-invalid={error !== null}
          aria-describedby="ticket-error"
          className={`w-full rounded border px-3 py-2 tabular-nums ${
            error ? "border-red-600" : "border-zinc-300"
          }`}
        />
        <p id="ticket-error" role="alert" className="mt-1 min-h-5 text-sm text-red-700">
          {error}
        </p>
      </div>

      <dl className="space-y-2 text-sm tabular-nums">
        <div className="flex justify-between">
          <dt className="text-zinc-600">Order value</dt>
          <dd className="font-medium">{orderValue === null ? "—" : formatPaise(orderValue)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-600">Available balance</dt>
          <dd>{hydrated ? formatPaise(balance) : "—"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-600">You hold</dt>
          <dd>{hydrated ? `${held} ${held === 1 ? "share" : "shares"}` : "—"}</dd>
        </div>
      </dl>

      <button
        type="submit"
        disabled={!canSubmit}
        className={`mt-auto rounded px-4 py-3 font-medium text-white disabled:cursor-not-allowed disabled:opacity-40 ${
          isBuy ? "bg-green-700" : "bg-red-700"
        }`}
      >
        {isBuy ? "Buy" : "Sell"} {symbol}
      </button>
    </form>
  );
}
