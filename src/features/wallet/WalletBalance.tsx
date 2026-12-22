"use client";

import { formatPaise } from "@/domain/money";
import { usePortfolioStore } from "@/stores/portfolioStore";
import { usePortfolioHydrated } from "@/stores/usePortfolioHydrated";

export function WalletBalance() {
  const balance = usePortfolioStore((s) => s.balance);
  const hydrated = usePortfolioHydrated();

  return (
    <span className="ml-auto tabular-nums text-zinc-600">
      Balance{" "}
      <span className="font-medium text-zinc-900">{hydrated ? formatPaise(balance) : "—"}</span>
    </span>
  );
}
