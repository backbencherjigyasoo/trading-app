import { createFeed } from "./feed";
import type { Quote } from "./quote";

export type FeedCommand = { type: "setRate"; ticksPerSecond: number };

// Runs off the main thread, so ticks keep coming while the page is busy.
const feed = createFeed({
  onTicks: (ticks: Quote[]) => self.postMessage(ticks),
});

self.onmessage = ({ data }: MessageEvent<FeedCommand>) => {
  if (data.type === "setRate") feed.setRate(data.ticksPerSecond);
};

feed.start();
