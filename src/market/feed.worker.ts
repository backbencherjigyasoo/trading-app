import { createFeed } from "./feed";
import type { Quote, Quotes } from "./quote";

export type FeedCommand =
  | { type: "start"; quotes: Quotes; ticksPerSecond: number }
  | { type: "setRate"; ticksPerSecond: number };

// Runs off the main thread, so ticks keep coming while the page is busy.
let feed: ReturnType<typeof createFeed> | undefined;

self.onmessage = ({ data }: MessageEvent<FeedCommand>) => {
  if (data.type === "start") {
    feed?.stop();
    feed = createFeed({
      startingQuotes: data.quotes,
      ticksPerSecond: data.ticksPerSecond,
      onTicks: (ticks: Quote[]) => self.postMessage(ticks),
    });
    feed.start();
  } else {
    feed?.setRate(data.ticksPerSecond);
  }
};
