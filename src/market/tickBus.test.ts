import { describe, expect, it, vi } from "vitest";
import { onTick, publishTick } from "./tickBus";

const tick = { symbol: "TCS" as const, ltp: 310_000, prevClose: 310_000 };

describe("tickBus", () => {
  it("gives every tick to every listener, until they stop listening", () => {
    const a = vi.fn();
    const b = vi.fn();
    const stopA = onTick(a);
    onTick(b);

    publishTick(tick);
    publishTick({ ...tick, ltp: 310_005 });
    stopA();
    publishTick({ ...tick, ltp: 310_010 });

    expect(a).toHaveBeenCalledTimes(2);
    expect(b).toHaveBeenCalledTimes(3);
  });

  it("keeps going when one listener throws", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const after = vi.fn();
    onTick(() => {
      throw new Error("boom");
    });
    onTick(after);

    publishTick(tick);

    expect(after).toHaveBeenCalledOnce();
    error.mockRestore();
  });
});
