import { afterEach, describe, expect, it, vi } from "vitest";
import { createFeed } from "./feed";
import { nextPrice, PRICE_STEP } from "./nextPrice";
import { initialQuotes, type Quote } from "./quote";

describe("nextPrice", () => {
  it("stays on the price step and inside the daily band", () => {
    const quote: Quote = { symbol: "TCS", ltp: 310_000, prevClose: 310_000 };
    for (let i = 0; i < 100_000; i++) {
      // Always try to move up, to push against the upper limit
      quote.ltp = nextPrice(quote, i < 50_000 ? () => 0 : Math.random);
      expect(quote.ltp % PRICE_STEP).toBe(0);
      expect(quote.ltp).toBeGreaterThanOrEqual(279_000);
      expect(quote.ltp).toBeLessThanOrEqual(341_000);
    }
  });
});

describe("createFeed", () => {
  it("carries on from the quotes it is given", () => {
    vi.useFakeTimers();
    const startingQuotes = initialQuotes();
    for (const quote of Object.values(startingQuotes)) quote.ltp += 100; // 100 paise above start
    const ticks: Quote[] = [];
    const feed = createFeed({ onTicks: (batch) => ticks.push(...batch), ticksPerSecond: 100, startingQuotes });
    feed.start();
    vi.advanceTimersByTime(1000);
    feed.stop();

    expect(ticks.length).toBeGreaterThan(0);
    // Each stock moves a little per tick, so it stays near the given price, not the original.
    for (const tick of ticks.slice(0, 5)) {
      expect(Math.abs(tick.ltp - startingQuotes[tick.symbol].ltp)).toBeLessThan(500);
    }
  });

  afterEach(() => vi.useRealTimers());

  function countTicks(ticksPerSecond: number, ms: number) {
    vi.useFakeTimers();
    const onTicks = vi.fn<(ticks: Quote[]) => void>();
    const feed = createFeed({ onTicks, ticksPerSecond });
    feed.start();
    feed.start(); // a second start must not double the rate
    vi.advanceTimersByTime(ms);
    feed.stop();
    vi.advanceTimersByTime(ms);
    return onTicks.mock.calls.flatMap(([ticks]) => ticks).length;
  }

  it("emits at the configured rate", () => {
    expect(countTicks(500, 1000)).toBe(500);
  });

  it("handles rates below one tick per batch", () => {
    expect(countTicks(5, 2000)).toBe(10);
  });
});
