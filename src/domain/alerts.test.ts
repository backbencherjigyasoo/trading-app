import { describe, expect, it } from "vitest";
import {
  createAlert,
  deleteAlert,
  isAlerts,
  isReached,
  MAX_ALERTS,
  markTriggered,
  parseTarget,
  triggeredBy,
  type Alert,
} from "./alerts";

const alert = (overrides: Partial<Alert> = {}): Alert => ({
  id: "a1",
  symbol: "TCS",
  direction: "above",
  target: 315_000,
  status: "active",
  createdAt: 1,
  ...overrides,
});

const input = (overrides: Record<string, unknown> = {}) => ({
  id: "new",
  symbol: "TCS" as const,
  direction: "above" as const,
  targetText: "3150",
  ltp: 310_000,
  now: 5,
  ...overrides,
});

describe("parseTarget", () => {
  it.each([
    ["3150", 315_000],
    ["3150.5", 315_050],
    ["3150.50", 315_050],
    ["0.05", 5],
    ["  410  ", 41_000],
    ["1000000", 100_000_000],
  ])("reads %j as %i paise", (text, paise) => {
    expect(parseTarget(text)).toEqual({ ok: true, paise });
  });

  it.each([
    ["", "Enter a target price."],
    ["   ", "Enter a target price."],
    ["abc", "Enter a price like"],
    ["1e3", "Enter a price like"],
    ["-5", "Enter a price like"],
    ["+5", "Enter a price like"],
    ["3,150", "Enter a price like"],
    ["3150.555", "Enter a price like"],
    [".5", "Enter a price like"],
    ["5.", "Enter a price like"],
    ["0", "greater than ₹0"],
    ["0.00", "greater than ₹0"],
    ["1000000.01", "at most"],
    ["999999999", "at most"],
  ])("rejects %j", (text, message) => {
    const result = parseTarget(text);
    expect(result.ok).toBe(false);
    expect(result).toMatchObject({ error: expect.stringContaining(message) });
  });
});

describe("isReached", () => {
  it("reaches 'above' at the target or higher, 'below' at the target or lower", () => {
    expect(isReached("above", 100, 99)).toBe(false);
    expect(isReached("above", 100, 100)).toBe(true);
    expect(isReached("above", 100, 101)).toBe(true);
    expect(isReached("below", 100, 101)).toBe(false);
    expect(isReached("below", 100, 100)).toBe(true);
    expect(isReached("below", 100, 99)).toBe(true);
  });
});

describe("createAlert", () => {
  it("creates an active alert on the far side of the price", () => {
    const result = createAlert([], input());
    expect(result).toEqual({
      ok: true,
      alerts: [{ id: "new", symbol: "TCS", direction: "above", target: 315_000, status: "active", createdAt: 5 }],
    });
  });

  it.each(["", "abc", "0", "-1", "10.999", "1e3"])("cannot save an invalid target: %j", (targetText) => {
    expect(createAlert([], input({ targetText }))).toMatchObject({ ok: false });
  });

  it("rejects a target the price is already past, and says what to do", () => {
    const above = createAlert([], input({ targetText: "3050" })); // price is 3100
    expect(above).toMatchObject({ ok: false });
    expect(JSON.stringify(above)).toContain("higher target");

    const below = createAlert([], input({ direction: "below", targetText: "3150" }));
    expect(JSON.stringify(below)).toContain("lower target");
  });

  it("rejects a target equal to the current price", () => {
    expect(createAlert([], input({ targetText: "3100" }))).toMatchObject({ ok: false });
  });

  it("rejects an identical active alert, but allows one that was already triggered", () => {
    expect(createAlert([alert()], input())).toMatchObject({ ok: false, error: "You already have this alert." });
    expect(createAlert([alert({ status: "triggered", triggeredAt: 2, triggeredPrice: 315_000 })], input())).toMatchObject({
      ok: true,
    });
  });

  it("caps the number of alerts", () => {
    const many = Array.from({ length: MAX_ALERTS }, (_, i) => alert({ id: `x${i}`, target: 400_000 + i }));
    expect(createAlert(many, input())).toMatchObject({ ok: false });
  });
});

describe("triggeredBy", () => {
  const tick = (ltp: number, symbol = "TCS" as const) => ({ symbol, ltp });

  it("fires when the price reaches the target", () => {
    expect(triggeredBy([alert()], tick(314_995))).toEqual([]);
    expect(triggeredBy([alert()], tick(315_000)).map((a) => a.id)).toEqual(["a1"]);
    expect(triggeredBy([alert({ direction: "below", target: 300_000 })], tick(299_995))).toHaveLength(1);
  });

  it("only looks at the stock that ticked", () => {
    expect(triggeredBy([alert()], tick(400_000, "INFY" as never))).toEqual([]);
  });

  it("never fires an alert that is already triggered", () => {
    const done = alert({ status: "triggered", triggeredAt: 2, triggeredPrice: 315_000 });
    expect(triggeredBy([done], tick(999_999))).toEqual([]);
  });

  it("fires every alert reached by the same tick", () => {
    const alerts = [
      alert({ id: "a", target: 315_000 }),
      alert({ id: "b", target: 314_000 }),
      alert({ id: "c", target: 316_000 }),
      alert({ id: "d", direction: "below", target: 320_000 }),
    ];
    expect(triggeredBy(alerts, tick(315_500)).map((a) => a.id)).toEqual(["a", "b", "d"]);
  });

  it("does not fire again once marked, however long the price stays past it", () => {
    const alerts = [alert()];
    const due = triggeredBy(alerts, tick(316_000));
    const after = markTriggered(alerts, due.map((a) => a.id), 316_000, 9);

    expect(after[0]).toMatchObject({ status: "triggered", triggeredAt: 9, triggeredPrice: 316_000 });
    expect(triggeredBy(after, tick(317_000))).toEqual([]);
    expect(triggeredBy(after, tick(316_000))).toEqual([]);
  });
});

describe("deleteAlert and isAlerts", () => {
  it("deletes only the chosen alert", () => {
    expect(deleteAlert([alert({ id: "a" }), alert({ id: "b" })], "a").map((a) => a.id)).toEqual(["b"]);
  });

  it("accepts good data, including triggered alerts", () => {
    expect(isAlerts([])).toBe(true);
    expect(isAlerts([alert(), alert({ id: "b", status: "triggered", triggeredAt: 2, triggeredPrice: 315_000 })])).toBe(true);
  });

  it.each([
    ["not an array", {}],
    ["empty id", [alert({ id: "" })]],
    ["duplicate ids", [alert(), alert()]],
    ["unknown stock", [alert({ symbol: "FAKE" as never })]],
    ["bad direction", [alert({ direction: "sideways" as never })]],
    ["zero target", [alert({ target: 0 })]],
    ["fractional target", [alert({ target: 3150.5 })]],
    ["bad status", [alert({ status: "done" as never })]],
    ["triggered without a time", [alert({ status: "triggered", triggeredPrice: 1 })]],
  ])("rejects %s", (_name, value) => {
    expect(isAlerts(value)).toBe(false);
  });
});
