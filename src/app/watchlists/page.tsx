import type { Metadata } from "next";
import { WatchlistsView } from "@/features/watchlists/WatchlistsView";

export const metadata: Metadata = { title: "Watchlists · Trading App" };

export default function WatchlistsPage() {
  return <WatchlistsView />;
}
