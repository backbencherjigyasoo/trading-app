import type { Metadata } from "next";
import { HoldingsSummary } from "@/features/holdings/HoldingsSummary";
import { HoldingsTable } from "@/features/holdings/HoldingsTable";

export const metadata: Metadata = { title: "Holdings · Trading App" };

export default function HoldingsPage() {
  return (
    <>
      <h1 className="mb-4 text-xl font-semibold">Holdings</h1>
      <HoldingsSummary />
      <HoldingsTable />
    </>
  );
}
