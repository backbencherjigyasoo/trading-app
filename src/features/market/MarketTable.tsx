import { SYMBOLS } from "@/market/stocks";
import { ChangeCell, ChangePercentCell, LtpCell } from "./PriceCells";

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
          </tr>
        </thead>
        <tbody>
          {SYMBOLS.map((symbol) => (
            <tr key={symbol} className="border-t border-zinc-200">
              <th scope="row" className="px-4 py-2 text-left font-medium">{symbol}</th>
              <LtpCell symbol={symbol} />
              <ChangeCell symbol={symbol} />
              <ChangePercentCell symbol={symbol} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
