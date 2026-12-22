import type { Paise } from "../domain/money";
import type { Quote } from "./quote";

/** Smallest price step: 5 paise. */
export const PRICE_STEP: Paise = 5;

const MAX_MOVE_PER_TICK = 0.0005; // 0.05% of the price
const DAILY_BAND = 0.1; // ±10% of the previous close
const PULL_TO_CLOSE = 2;

/** The lowest and highest price a stock may trade at, on the price step. */
export function priceBounds(prevClose: Paise): { min: Paise; max: Paise } {
  return {
    min: Math.ceil((prevClose * (1 - DAILY_BAND)) / PRICE_STEP) * PRICE_STEP,
    max: Math.floor((prevClose * (1 + DAILY_BAND)) / PRICE_STEP) * PRICE_STEP,
  };
}

/** One step of a random walk that drifts back towards the previous close. */
export function nextPrice(
  { ltp, prevClose }: Quote,
  random: () => number = Math.random,
): Paise {
  const maxSteps = Math.max(1, Math.round((ltp * MAX_MOVE_PER_TICK) / PRICE_STEP));
  const steps = 1 + Math.floor(random() * maxSteps);

  const drift = (ltp - prevClose) / prevClose;
  const direction = random() < 0.5 - drift * PULL_TO_CLOSE ? 1 : -1;

  const { min, max } = priceBounds(prevClose);
  return Math.min(max, Math.max(min, ltp + direction * steps * PRICE_STEP));
}
