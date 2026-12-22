"use client";

import type { ReactNode } from "react";
import type { Alert } from "@/domain/alerts";
import { formatPaise } from "@/domain/money";
import { formatDateTime } from "@/lib/formatDateTime";
import { usePriceStore } from "@/market/priceStore";
import { useAlertStore } from "@/stores/alertStore";
import { useAlertsHydrated } from "@/stores/useAlertsHydrated";

const condition = (alert: Alert) => `${alert.direction === "above" ? "Above" : "Below"} ${formatPaise(alert.target)}`;

function DeleteButton({ alert }: { alert: Alert }) {
  const remove = useAlertStore((s) => s.remove);
  return (
    <button
      type="button"
      onClick={() => remove(alert.id)}
      aria-label={`Delete alert: ${alert.symbol} ${condition(alert).toLowerCase()}`}
      className="rounded px-2 py-1 text-zinc-500 hover:bg-zinc-100 hover:text-red-700"
    >
      Delete
    </button>
  );
}

function CurrentPrice({ alert }: { alert: Alert }) {
  const ltp = usePriceStore((s) => s.quotes[alert.symbol].ltp);
  const ready = usePriceStore((s) => s.ready);
  return <td className="px-4 py-2 text-right">{ready ? formatPaise(ltp) : "—"}</td>;
}

function Section({
  title,
  empty,
  headers,
  children,
  isEmpty,
}: {
  title: string;
  empty: string;
  headers: string[];
  children: ReactNode;
  isEmpty: boolean;
}) {
  return (
    <section className="mt-6" aria-label={title}>
      <h2 className="mb-2 text-base font-semibold">{title}</h2>
      {isEmpty ? (
        <p className="rounded border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-600">{empty}</p>
      ) : (
        <div className="overflow-x-auto rounded border border-zinc-200">
          <table className="w-full text-sm tabular-nums whitespace-nowrap">
            <thead className="bg-zinc-50 text-zinc-600">
              <tr>
                {headers.map((header, i) => (
                  <th key={header} scope="col" className={`px-4 py-2 font-medium ${i === 0 || i === 1 ? "text-left" : "text-right"}`}>
                    {header}
                  </th>
                ))}
                <th scope="col" className="px-4 py-2"><span className="sr-only">Delete</span></th>
              </tr>
            </thead>
            <tbody>{children}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export function AlertsList() {
  const alerts = useAlertStore((s) => s.alerts);
  const hydrated = useAlertsHydrated();

  if (!hydrated) return <p className="mt-6 text-sm text-zinc-500">Loading alerts…</p>;

  const active = alerts.filter((a) => a.status === "active");
  // Newest first.
  const triggered = alerts.filter((a) => a.status === "triggered").sort((a, b) => b.triggeredAt! - a.triggeredAt!);

  return (
    <>
      <Section
        title={`Active alerts (${active.length})`}
        empty="No active alerts. Create one above."
        headers={["Stock", "Condition", "Current price"]}
        isEmpty={active.length === 0}
      >
        {active.map((alert) => (
          <tr key={alert.id} className="border-t border-zinc-200">
            <th scope="row" className="px-4 py-2 text-left font-medium">{alert.symbol}</th>
            <td className="px-4 py-2">{condition(alert)}</td>
            <CurrentPrice alert={alert} />
            <td className="px-4 py-2 text-right"><DeleteButton alert={alert} /></td>
          </tr>
        ))}
      </Section>

      <Section
        title={`Triggered alerts (${triggered.length})`}
        empty="No alerts have triggered yet."
        headers={["Stock", "Condition", "Triggered at", "Price then"]}
        isEmpty={triggered.length === 0}
      >
        {triggered.map((alert) => (
          <tr key={alert.id} className="border-t border-zinc-200">
            <th scope="row" className="px-4 py-2 text-left font-medium">{alert.symbol}</th>
            <td className="px-4 py-2">{condition(alert)}</td>
            <td className="px-4 py-2 text-right">{formatDateTime(alert.triggeredAt!)}</td>
            <td className="px-4 py-2 text-right">{formatPaise(alert.triggeredPrice!)}</td>
            <td className="px-4 py-2 text-right"><DeleteButton alert={alert} /></td>
          </tr>
        ))}
      </Section>
    </>
  );
}
