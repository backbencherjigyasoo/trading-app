"use client";

import Link from "next/link";
import { formatPaise } from "@/domain/money";
import { formatDateTime } from "@/lib/formatDateTime";
import { usePortfolioStore } from "@/stores/portfolioStore";
import { usePortfolioHydrated } from "@/stores/usePortfolioHydrated";

export function OrderConfirmation({ id }: { id: string }) {
  const order = usePortfolioStore((s) => s.orders.find((o) => o.id === id));
  const hydrated = usePortfolioHydrated();

  if (!hydrated) return <p className="text-sm text-zinc-500">Loading order…</p>;

  if (!order) {
    return (
      <div>
        <h1 className="text-xl font-semibold">Order not found</h1>
        <p className="mt-2 text-sm text-zinc-600">
          This order doesn&apos;t exist in this browser. See <Link href="/orders" className="underline">all orders</Link>.
        </p>
      </div>
    );
  }

  const rows: [string, string][] = [
    ["Stock", order.symbol],
    ["Side", order.side === "BUY" ? "Buy" : "Sell"],
    ["Quantity", String(order.quantity)],
    ["Price", formatPaise(order.price)],
    ["Order value", formatPaise(order.value)],
    ["Placed at", formatDateTime(order.placedAt)],
  ];

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-semibold text-green-700">Order placed</h1>
      <dl className="mt-4 divide-y divide-zinc-200 rounded border border-zinc-200 text-sm tabular-nums">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between px-4 py-2">
            <dt className="text-zinc-600">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1 text-xs text-zinc-500">Order ID {order.id}</p>
      <div className="mt-4 flex gap-4 text-sm">
        <Link href="/market" className="underline">Back to market</Link>
        <Link href="/orders" className="underline">All orders</Link>
      </div>
    </div>
  );
}
