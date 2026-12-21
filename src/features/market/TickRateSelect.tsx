"use client";

import { TICK_RATES, useFeedSettings } from "@/market/feedSettings";

/** Debug control for load testing. */
export function TickRateSelect() {
  const { ticksPerSecond, setTicksPerSecond } = useFeedSettings();

  return (
    <label className="flex items-center gap-2 text-sm text-zinc-600">
      Ticks per second
      <select
        value={ticksPerSecond}
        onChange={(event) => setTicksPerSecond(Number(event.target.value))}
        className="rounded border border-zinc-300 bg-white px-2 py-1"
      >
        {TICK_RATES.map((rate) => (
          <option key={rate} value={rate}>
            {rate}
          </option>
        ))}
      </select>
    </label>
  );
}
