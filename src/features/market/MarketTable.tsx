import { SYMBOLS } from "@/market/stocks";
import { MarketRow } from "./MarketRow";

export function MarketTable() {
  return (
    <div className="overflow-x-auto rounded border border-zinc-200">
      <table className="w-full text-sm tabular-nums whitespace-nowrap">
        <thead className="bg-zinc-50 text-zinc-600">
          <tr>
            <th scope="col" className="px-4 py-2 text-left font-medium">Symbol</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">LTP</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Change</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Change %</th>
            <th scope="col" className="px-4 py-2 text-right font-medium">Trade</th>
          </tr>
        </thead>
        <tbody>
          {SYMBOLS.map((symbol) => (
            <MarketRow key={symbol} symbol={symbol} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
