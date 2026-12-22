const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "medium" });

/** e.g. "22 Dec 2026, 1:34:52 pm". */
export function formatDateTime(timestamp: number): string {
  return dateTime.format(timestamp);
}
