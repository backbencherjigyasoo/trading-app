import type { Metadata } from "next";
import { OrderHistory } from "@/features/orders/OrderHistory";

export const metadata: Metadata = { title: "Orders · Trading App" };

export default function OrdersPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Orders</h1>
      <OrderHistory />
    </>
  );
}
