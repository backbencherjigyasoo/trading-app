"use client";

import { useState } from "react";
import { MAX_NAME_LENGTH } from "@/domain/watchlists";

interface Props {
  initialName?: string;
  submitLabel: string;
  /** Returns an error message to show, or null when it worked. */
  onSubmit: (name: string) => string | null;
  onCancel: () => void;
}

export function NameForm({ initialName = "", submitLabel, onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setError(onSubmit(name));
      }}
      onKeyDown={(event) => event.key === "Escape" && onCancel()}
      className="flex flex-wrap items-start gap-2"
    >
      <div>
        <label htmlFor="watchlist-name" className="sr-only">
          Watchlist name
        </label>
        <input
          id="watchlist-name"
          autoFocus
          autoComplete="off"
          maxLength={MAX_NAME_LENGTH + 10} // lets the rules explain a too-long name
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="Watchlist name"
          aria-invalid={error !== null}
          aria-describedby="watchlist-name-error"
          className={`rounded border px-3 py-1.5 text-sm ${error ? "border-red-600" : "border-zinc-300"}`}
        />
        <p id="watchlist-name-error" role="alert" className="mt-1 min-h-5 text-sm text-red-700">
          {error}
        </p>
      </div>
      <button type="submit" className="rounded bg-zinc-900 px-3 py-1.5 text-sm text-white">
        {submitLabel}
      </button>
      <button type="button" onClick={onCancel} className="rounded px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100">
        Cancel
      </button>
    </form>
  );
}
