import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmation } from "@/features/orders/OrderConfirmation";

export const metadata: Metadata = { title: "Order · Trading App" };

async function Order({ params }: Pick<PageProps<"/orders/[id]">, "params">) {
  const { id } = await params;
  return <OrderConfirmation id={id} />;
}

export default function OrderPage(props: PageProps<"/orders/[id]">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Loading order…</p>}>
      <Order params={props.params} />
    </Suspense>
  );
}
