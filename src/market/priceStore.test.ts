import { beforeEach, describe, expect, it } from "vitest";
import { usePriceStore } from "./priceStore";

const tcs = (ltp: number) => ({ symbol: "TCS" as const, ltp, prevClose: 310_000 });

describe("priceStore", () => {
  beforeEach(() => usePriceStore.setState(usePriceStore.getInitialState()));

  it("is not ready until saved prices are loaded", () => {
    expect(usePriceStore.getState().ready).toBe(false);
    usePriceStore.getState().loadQuotes([]);
    expect(usePriceStore.getState().ready).toBe(true);
  });

  it("marks ticks as ticks, and loaded prices as a load", () => {
    usePriceStore.getState().loadQuotes([tcs(310_500)]);
    expect(usePriceStore.getState().source).toBe("load");

    usePriceStore.getState().applyTicks([tcs(310_550)]);
    expect(usePriceStore.getState().source).toBe("tick");
  });

  it("only replaces the quotes that changed", () => {
    const before = usePriceStore.getState().quotes;
    usePriceStore.getState().applyTicks([tcs(310_050)]);
    const after = usePriceStore.getState().quotes;

    expect(after.TCS.ltp).toBe(310_050);
    expect(after.INFY).toBe(before.INFY); // same object, so its row doesn't re-render
  });
});
