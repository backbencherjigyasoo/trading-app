import { afterEach, describe, expect, it, vi } from "vitest";
import { createFeed } from "./feed";
import { nextPrice, PRICE_STEP } from "./nextPrice";
import type { Quote } from "./quote";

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
