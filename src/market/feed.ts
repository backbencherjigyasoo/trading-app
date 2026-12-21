import { nextPrice } from "./nextPrice";
import { initialQuotes, type Quote } from "./quote";
import { SYMBOLS } from "./stocks";

export const DEFAULT_TICKS_PER_SECOND = 10;

const BATCH_MS = 100;

interface FeedOptions {
  onTicks: (ticks: Quote[]) => void;
  ticksPerSecond?: number;
  random?: () => number;
}

/** Mock market-data feed. Emits ticks in batches, one batch every 100 ms. */
export function createFeed({
  onTicks,
  ticksPerSecond = DEFAULT_TICKS_PER_SECOND,
  random = Math.random,
}: FeedOptions) {
  const quotes = initialQuotes();
  let rate = ticksPerSecond;
  let due = 0; // carries fractions of a tick between batches
  let timer: ReturnType<typeof setInterval> | undefined;

  function tick(): Quote {
    const symbol = SYMBOLS[Math.floor(random() * SYMBOLS.length)];
    const quote = { ...quotes[symbol], ltp: nextPrice(quotes[symbol], random) };
    quotes[symbol] = quote;
    return quote;
  }

  function emitBatch() {
    due += (rate * BATCH_MS) / 1000;
    const count = Math.floor(due);
    due -= count;
    if (count > 0) onTicks(Array.from({ length: count }, tick));
  }

  return {
    start() {
      timer ??= setInterval(emitBatch, BATCH_MS);
    },
    stop() {
      clearInterval(timer);
      timer = undefined;
    },
    setRate(next: number) {
      if (Number.isFinite(next) && next >= 0) rate = next;
    },
  };
}
