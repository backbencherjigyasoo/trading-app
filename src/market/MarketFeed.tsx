"use client";

import { useEffect, useRef } from "react";
import type { FeedCommand } from "./feed.worker";
import { useFeedSettings } from "./feedSettings";
import { usePriceStore } from "./priceStore";
import type { Quote } from "./quote";
import { publishTick } from "./tickBus";
import { loadQuotes, saveQuotes } from "./savedQuotes";
import type { StockSymbol } from "./stocks";

const SAVE_EVERY_MS = 1000;

/** Connects the feed worker to the price store. Mounted once, in the root layout. */
export function MarketFeed() {
  const workerRef = useRef<Worker | null>(null);
  const ticksPerSecond = useFeedSettings((s) => s.ticksPerSecond);

  useEffect(() => {
    // Carry on from the prices saved before the last reload or close.
    const quotes = loadQuotes(window.localStorage);
    usePriceStore.getState().loadQuotes(Object.values(quotes));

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
      for (const tick of data) {
        pending.set(tick.symbol, tick);
        quotes[tick.symbol] = tick; // kept up to date even when the tab is hidden
        publishTick(tick); // every tick, for listeners like price alerts
      }
      frame ??= requestAnimationFrame(flush);
    };
    workerRef.current = worker;

    const start: FeedCommand = {
      type: "start",
      quotes,
      ticksPerSecond: useFeedSettings.getState().ticksPerSecond,
    };
    worker.postMessage(start);

    const save = () => saveQuotes(window.localStorage, quotes);
    const saveTimer = setInterval(save, SAVE_EVERY_MS);
    window.addEventListener("pagehide", save);

    return () => {
      save();
      clearInterval(saveTimer);
      window.removeEventListener("pagehide", save);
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
