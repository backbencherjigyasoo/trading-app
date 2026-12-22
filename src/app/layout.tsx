import type { Metadata } from "next";
import Link from "next/link";
import { Toaster } from "sonner";
import { AlertWatcher } from "@/features/alerts/AlertWatcher";
import { TicketDialog } from "@/features/ticket/TicketDialog";
import { WalletBalance } from "@/features/wallet/WalletBalance";
import { MarketFeed } from "@/market/MarketFeed";
import { StoreSync } from "@/stores/StoreSync";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trading App",
  description: "Simulated trading with a mock market-data feed",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <MarketFeed />
        <StoreSync />
        <TicketDialog />
        <AlertWatcher />
        <Toaster position="top-right" visibleToasts={10} closeButton />
        <header className="border-b border-zinc-200">
          <nav className="mx-auto flex max-w-4xl gap-6 px-4 py-3 text-sm">
            <span className="font-semibold">Trading App</span>
            <Link href="/market">Market</Link>
            <Link href="/watchlists">Watchlists</Link>
            <Link href="/holdings">Holdings</Link>
            <Link href="/orders">Orders</Link>
            <Link href="/alerts">Alerts</Link>
            <WalletBalance />
          </nav>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
