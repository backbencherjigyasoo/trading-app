"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { StockSymbol } from "@/market/stocks";
import { useWatchlistStore } from "@/stores/watchlistStore";
import { WatchlistRow } from "./WatchlistRow";

/** Rows only move up and down. */
const lockToVertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });

interface Props {
  listId: string;
  symbols: readonly StockSymbol[];
  onRemove: (symbol: StockSymbol) => void;
}

export function WatchlistTable({ listId, symbols, onRemove }: Props) {
  const moveStock = useWatchlistStore((s) => s.moveStock);

  const sensors = useSensors(
    // A small distance, so a stray click on the handle isn't treated as a drag.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) {
      moveStock(listId, active.id as StockSymbol, over.id as StockSymbol);
    }
  }

  return (
    <div className="overflow-x-auto rounded border border-zinc-200">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[lockToVertical]}
        onDragEnd={handleDragEnd}
      >
        <table className="w-full text-sm tabular-nums whitespace-nowrap">
          <thead className="bg-zinc-50 text-zinc-600">
            <tr>
              <th scope="col" className="w-10 px-2 py-2"><span className="sr-only">Reorder</span></th>
              <th scope="col" className="px-2 py-2 text-left font-medium">Symbol</th>
              <th scope="col" className="px-4 py-2 text-right font-medium">LTP</th>
              <th scope="col" className="px-4 py-2 text-right font-medium">Change</th>
              <th scope="col" className="px-4 py-2 text-right font-medium">Change %</th>
              <th scope="col" className="w-10 px-2 py-2"><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            <SortableContext items={[...symbols]} strategy={verticalListSortingStrategy}>
              {symbols.map((symbol) => (
                <WatchlistRow key={symbol} symbol={symbol} onRemove={onRemove} />
              ))}
            </SortableContext>
          </tbody>
        </table>
      </DndContext>
    </div>
  );
}
