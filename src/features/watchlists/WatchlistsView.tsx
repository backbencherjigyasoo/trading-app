"use client";

import { useState } from "react";
import type { StockSymbol } from "@/market/stocks";
import { useWatchlistsHydrated } from "@/stores/useWatchlistsHydrated";
import { useWatchlistStore } from "@/stores/watchlistStore";
import { NameForm } from "./NameForm";
import { StockPicker } from "./StockPicker";
import { WatchlistTable } from "./WatchlistTable";

type Mode = "idle" | "creating" | "renaming" | "deleting";

const buttonClass = "rounded border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50";

export function WatchlistsView() {
  const lists = useWatchlistStore((s) => s.lists);
  const { createList, renameList, deleteList, addStock, removeStock } = useWatchlistStore.getState();
  const hydrated = useWatchlistsHydrated();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!hydrated) return <p className="text-sm text-zinc-500">Loading watchlists…</p>;

  // If the chosen list is gone (e.g. deleted in another tab), fall back to the first one.
  const active = lists.find((list) => list.id === selectedId) ?? lists[0];

  function create(name: string) {
    const result = createList(name);
    if (!result.ok) return result.error;
    setSelectedId(result.id);
    setMode("idle");
    return null;
  }

  function showResult(result: { ok: boolean; error?: string }) {
    setNotice(result.ok ? null : (result.error ?? null));
  }

  return (
    <div>
      <div role="tablist" aria-label="Watchlists" className="flex flex-wrap items-center gap-2">
        {lists.map((list) => (
          <button
            key={list.id}
            role="tab"
            type="button"
            aria-selected={list.id === active?.id}
            onClick={() => {
              setSelectedId(list.id);
              setMode("idle");
              setNotice(null);
            }}
            className={`rounded-full border px-3 py-1 text-sm ${
              list.id === active?.id
                ? "border-zinc-900 bg-zinc-900 text-white"
                : "border-zinc-300 text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            {list.name}
          </button>
        ))}
        <button type="button" onClick={() => setMode("creating")} className={buttonClass}>
          + New list
        </button>
      </div>

      {mode === "creating" && (
        <div className="mt-4">
          <NameForm submitLabel="Create" onSubmit={create} onCancel={() => setMode("idle")} />
        </div>
      )}

      {notice && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {notice}
        </p>
      )}

      {!active ? (
        <p className="mt-6 rounded border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600">
          You have no watchlists. Create one to start following stocks.
        </p>
      ) : (
        <section aria-label={active.name} className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-semibold">{active.name}</h1>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setPickerOpen(true)} className={buttonClass}>
                Add stocks
              </button>
              <button type="button" onClick={() => setMode("renaming")} className={buttonClass}>
                Rename
              </button>
              <button type="button" onClick={() => setMode("deleting")} className={buttonClass}>
                Delete
              </button>
            </div>
          </div>

          {mode === "renaming" && (
            <div className="mb-3">
              <NameForm
                key={active.id}
                initialName={active.name}
                submitLabel="Save"
                onSubmit={(name) => {
                  const result = renameList(active.id, name);
                  if (!result.ok) return result.error;
                  setMode("idle");
                  return null;
                }}
                onCancel={() => setMode("idle")}
              />
            </div>
          )}

          {mode === "deleting" && (
            <div role="alertdialog" aria-label="Confirm delete" className="mb-3 flex flex-wrap items-center gap-3 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm">
              <span>
                Delete “{active.name}”? Its stocks are not affected anywhere else.
              </span>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  showResult(deleteList(active.id));
                  setMode("idle");
                }}
                className="rounded bg-red-700 px-3 py-1.5 text-white"
              >
                Delete
              </button>
              <button type="button" onClick={() => setMode("idle")} className="rounded px-3 py-1.5 hover:bg-red-100">
                Cancel
              </button>
            </div>
          )}

          {active.symbols.length === 0 ? (
            <p className="rounded border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600">
              This watchlist is empty.{" "}
              <button type="button" onClick={() => setPickerOpen(true)} className="underline">
                Add stocks
              </button>
            </p>
          ) : (
            <WatchlistTable
              listId={active.id}
              symbols={active.symbols}
              onRemove={(symbol: StockSymbol) => showResult(removeStock(active.id, symbol))}
            />
          )}

          <StockPicker
            open={pickerOpen}
            listName={active.name}
            added={active.symbols}
            onAdd={(symbol) => showResult(addStock(active.id, symbol))}
            onClose={() => setPickerOpen(false)}
          />
        </section>
      )}
    </div>
  );
}
