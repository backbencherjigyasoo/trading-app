import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { safeJSONStorage } from "@/stores/safeStorage";
import { DEFAULT_TICKS_PER_SECOND } from "./feed";

export const TICK_RATES = [1, DEFAULT_TICKS_PER_SECOND, 50, 200, 500];

interface FeedSettings {
  ticksPerSecond: number;
  setTicksPerSecond: (ticksPerSecond: number) => void;
}

export const useFeedSettings = create<FeedSettings>()(
  devtools(
    persist(
      (set) => ({
        ticksPerSecond: DEFAULT_TICKS_PER_SECOND,
        setTicksPerSecond: (ticksPerSecond) => set({ ticksPerSecond }),
      }),
      { name: "feed-settings", skipHydration: true, storage: safeJSONStorage<{ ticksPerSecond: number }>() },
    ),
    { name: "feedSettings" },
  ),
);
