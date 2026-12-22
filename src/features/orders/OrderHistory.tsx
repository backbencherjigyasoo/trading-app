"use client";

import Link from "next/link";
import { formatPaise } from "@/domain/money";
import { usePortfolioStore } from "@/stores/portfolioStore";
import { usePortfolioHydrated } from "@/stores/usePortfolioHydrated";

export const orderTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "medium",
});

export function OrderHistory() {
  const orders = usePortfolioStore((s) => s.orders);
  const hydrated = usePortfolioHydrated();

  if (!hydrated) return <p className="text-sm text-zinc-500">Loading orders…</p>;

  if (orders.length === 0) {
    return (
      <p className="rounded border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600">
        No orders yet. Place one from the <Link href="/market" className="underline">market</Link>.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded border border-zinc-200">
      <table className="w-full text-sm tabular-nums whitespace-nowrap">
        <thead className="bg-zinc-50 text-zinc-600">
          <tr>
            <th scope="col" className="px-4 py-2 text-left font-medium">Time</th>
            <th scope="col" className="px-4 py-2 text-left font-medium">Symbol</th>
            <th scope="col" className="px-4 py-2 text-left font-medium">Side</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Qty</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Price</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Value</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-t border-zinc-200">
              <td className="px-4 py-2">
                <Link href={`/orders/${order.id}`} className="underline">
                  {orderTime.format(order.placedAt)}
                </Link>
              </td>
              <td className="px-4 py-2 font-medium">{order.symbol}</td>
              <td className={`px-4 py-2 ${order.side === "BUY" ? "text-green-700" : "text-red-700"}`}>
                {order.side === "BUY" ? "Buy" : "Sell"}
              </td>
              <td className="px-4 py-2 text-right">{order.quantity}</td>
              <td className="px-4 py-2 text-right">{formatPaise(order.price)}</td>
              <td className="px-4 py-2 text-right">{formatPaise(order.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
