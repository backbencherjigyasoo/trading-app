"use client";

import { useEffect, useRef } from "react";
import type { FeedCommand } from "./feed.worker";
import { useFeedSettings } from "./feedSettings";
import { usePriceStore } from "./priceStore";
import type { Quote } from "./quote";
import type { StockSymbol } from "./stocks";

/** Connects the feed worker to the price store. Mounted once, in the root layout. */
export function MarketFeed() {
  const workerRef = useRef<Worker | null>(null);
  const ticksPerSecond = useFeedSettings((s) => s.ticksPerSecond);

  useEffect(() => {
    const worker = new Worker(new URL("./feed.worker.ts", import.meta.url));
    // Only the newest quote per stock is kept until the next frame.
    const pending = new Map<StockSymbol, Quote>();
    let frame: number | undefined;

    function flush() {
      frame = undefined;
      usePriceStore.getState().applyTicks([...pending.values()]);
      pending.clear();
    }

    worker.onmessage = ({ data }: MessageEvent<Quote[]>) => {
      for (const tick of data) pending.set(tick.symbol, tick);
      frame ??= requestAnimationFrame(flush);
    };
    workerRef.current = worker;

    return () => {
      worker.terminate();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    useFeedSettings.persist.rehydrate();
  }, []);

  useEffect(() => {
    const command: FeedCommand = { type: "setRate", ticksPerSecond };
    workerRef.current?.postMessage(command);
  }, [ticksPerSecond]);

  return null;
}
