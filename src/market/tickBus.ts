import type { Quote } from "./quote";

type Listener = (tick: Quote) => void;

const listeners = new Set<Listener>();

/** Gets every tick as it arrives, not just the latest one per frame. Returns a way to stop listening. */
export function onTick(listener: Listener): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function publishTick(tick: Quote): void {
  for (const listener of listeners) {
    try {
      listener(tick);
    } catch (error) {
      // One faulty listener must not stop the feed or the other listeners.
      console.error(error);
    }
  }
}
