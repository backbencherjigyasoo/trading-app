"use client";

import { useEffect, useRef } from "react";
import { TicketPanel } from "./TicketPanel";
import { useTicketStore } from "./ticketStore";

/**
 * The Buy/Sell ticket as a side panel. Mounted once, in the root layout.
 * It is not modal, so prices keep moving and the rest of the app stays usable.
 */
export function TicketDialog() {
  const target = useTicketStore((s) => s.target);
  const close = useTicketStore((s) => s.close);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (target && !dialog.open) {
      dialog.show();
      // The form was rendered while the dialog was still hidden, so React's autoFocus missed.
      dialog.querySelector("input")?.focus();
    }
    if (!target && dialog.open) dialog.close();
  }, [target]);

  // Only modal dialogs close on Escape by themselves.
  useEffect(() => {
    if (!target) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [target, close]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="ticket-title"
      className="ticket-dialog fixed inset-y-0 right-0 left-auto z-10 m-0 h-dvh max-h-none w-full max-w-sm border-l border-zinc-200 bg-white p-0 shadow-xl"
    >
      {target && (
        <TicketPanel
          key={target.requestId}
          symbol={target.symbol}
          initialSide={target.side}
          requestId={target.requestId}
        />
      )}
    </dialog>
  );
}
