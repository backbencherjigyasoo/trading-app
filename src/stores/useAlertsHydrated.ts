import { useAlertStore } from "./alertStore";
import { useHydrated } from "./useHydrated";

export function useAlertsHydrated(): boolean {
  return useHydrated(useAlertStore);
}
