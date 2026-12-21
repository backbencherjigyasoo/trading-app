import type { Metadata } from "next";
import { MarketTable } from "@/features/market/MarketTable";
import { TickRateSelect } from "@/features/market/TickRateSelect";

export const metadata: Metadata = { title: "Market · Trading App" };

export default function MarketPage() {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold">Market</h1>
        <TickRateSelect />
      </div>
      <MarketTable />
    </>
  );
}
