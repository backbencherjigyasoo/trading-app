import { SYMBOLS, type StockSymbol } from "../market/stocks";
import { formatPaise, rupeesToPaise, type Paise } from "./money";

export type Direction = "above" | "below";

export interface Alert {
  id: string;
  symbol: StockSymbol;
  direction: Direction;
  target: Paise;
  status: "active" | "triggered";
  createdAt: number;
  triggeredAt?: number;
  /** The price that crossed the target. */
  triggeredPrice?: Paise;
}

export const MAX_ALERTS = 50;
export const MAX_TARGET: Paise = rupeesToPaise(1_000_000);

export type AlertsResult = { ok: true; alerts: Alert[] } | { ok: false; error: string };
export type TargetResult = { ok: true; paise: Paise } | { ok: false; error: string };

/**
 * Reads a typed target price like "3150" or "3150.50" into paise, using whole numbers only.
 * Anything else (empty, letters, "1e3", more than 2 decimals, zero, huge) is rejected.
 */
export function parseTarget(text: string): TargetResult {
  const trimmed = text.trim();
  if (trimmed === "") return { ok: false, error: "Enter a target price." };
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return { ok: false, error: "Enter a price like 3150 or 3150.50." };
  }
  const [whole, fraction = ""] = trimmed.split(".");
  if (whole.length > 8) return { ok: false, error: `Target can be at most ${formatPaise(MAX_TARGET)}.` };
  const paise = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (paise <= 0) return { ok: false, error: "Target must be greater than ₹0." };
  if (paise > MAX_TARGET) return { ok: false, error: `Target can be at most ${formatPaise(MAX_TARGET)}.` };
  return { ok: true, paise };
}

/** "Above" is reached at the target or higher, "below" at the target or lower. */
export function isReached(direction: Direction, target: Paise, ltp: Paise): boolean {
  return direction === "above" ? ltp >= target : ltp <= target;
}

interface NewAlert {
  id: string;
  symbol: StockSymbol;
  direction: Direction;
  targetText: string;
  /** The current price. An alert must start on the far side of its target, so a trigger is a real crossing. */
  ltp: Paise;
  now: number;
}

export function createAlert(alerts: readonly Alert[], input: NewAlert): AlertsResult {
  const { id, symbol, direction, targetText, ltp, now } = input;
  if (!(SYMBOLS as readonly string[]).includes(symbol)) return { ok: false, error: "Choose a stock." };
  if (direction !== "above" && direction !== "below") return { ok: false, error: "Choose above or below." };

  const target = parseTarget(targetText);
  if (!target.ok) return target;

  if (alerts.length >= MAX_ALERTS) return { ok: false, error: `You can have up to ${MAX_ALERTS} alerts.` };

  if (isReached(direction, target.paise, ltp)) {
    return {
      ok: false,
      error: `${symbol} is already ${direction === "above" ? "at or above" : "at or below"} ${formatPaise(target.paise)} (now ${formatPaise(ltp)}). Choose a ${direction === "above" ? "higher" : "lower"} target, or switch the direction.`,
    };
  }

  const duplicate = alerts.some(
    (a) => a.status === "active" && a.symbol === symbol && a.direction === direction && a.target === target.paise,
  );
  if (duplicate) return { ok: false, error: "You already have this alert." };

  const alert: Alert = { id, symbol, direction, target: target.paise, status: "active", createdAt: now };
  return { ok: true, alerts: [...alerts, alert] };
}

export function deleteAlert(alerts: readonly Alert[], id: string): Alert[] {
  return alerts.filter((alert) => alert.id !== id);
}

/** Active alerts for this stock that the price has reached. Alerts already triggered never come back. */
export function triggeredBy(alerts: readonly Alert[], tick: { symbol: StockSymbol; ltp: Paise }): Alert[] {
  return alerts.filter(
    (a) => a.status === "active" && a.symbol === tick.symbol && isReached(a.direction, a.target, tick.ltp),
  );
}

export function markTriggered(alerts: readonly Alert[], ids: readonly string[], ltp: Paise, now: number): Alert[] {
  return alerts.map((a) =>
    ids.includes(a.id) && a.status === "active"
      ? { ...a, status: "triggered", triggeredAt: now, triggeredPrice: ltp }
      : a,
  );
}

const isPaise = (value: unknown) => Number.isSafeInteger(value) && (value as number) > 0;

/** Checks data read from localStorage, which anyone can edit or corrupt. */
export function isAlerts(value: unknown): value is Alert[] {
  if (!Array.isArray(value) || value.length > MAX_ALERTS) return false;
  const ids = new Set<unknown>();
  return value.every((item) => {
    if (typeof item !== "object" || item === null) return false;
    const a = item as Record<string, unknown>;
    if (typeof a.id !== "string" || a.id === "" || ids.has(a.id)) return false;
    ids.add(a.id);
    const triggered = a.status === "triggered";
    return (
      (SYMBOLS as readonly unknown[]).includes(a.symbol) &&
      (a.direction === "above" || a.direction === "below") &&
      isPaise(a.target) &&
      (a.target as number) <= MAX_TARGET &&
      (a.status === "active" || triggered) &&
      Number.isFinite(a.createdAt) &&
      (!triggered || (Number.isFinite(a.triggeredAt) && isPaise(a.triggeredPrice)))
    );
  });
}
