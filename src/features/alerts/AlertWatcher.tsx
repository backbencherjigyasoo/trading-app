"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { formatPaise } from "@/domain/money";
import { onTick } from "@/market/tickBus";
import { useAlertStore } from "@/stores/alertStore";

/** Checks every tick against the alerts and shows a toast for each one that fires. Mounted once, in the root layout. */
export function AlertWatcher() {
  useEffect(() => {
    return onTick((tick) => {
      const fired = useAlertStore.getState().processTick(tick);
      for (const alert of fired) {
        toast(`${alert.symbol} went ${alert.direction} ${formatPaise(alert.target)}`, {
          description: `Now ${formatPaise(tick.ltp)}`,
          duration: 10_000,
        });
      }
    });
  }, []);

  return null;
}
