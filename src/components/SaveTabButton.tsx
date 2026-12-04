"use client";

import { useState } from "react";

type Props = {
  songId: string;
  title: string;
  artist: string;
  source: string;
  tabType: string;
  initiallySaved?: boolean;
};

export function SaveTabButton({
  songId,
  title,
  artist,
  source,
  tabType,
  initiallySaved = false,
}: Props) {
  const [saved, setSaved] = useState(initiallySaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      if (saved) {
        const res = await fetch(`/api/saved?songId=${encodeURIComponent(songId)}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Could not remove");
        setSaved(false);
      } else {
        const res = await fetch("/api/saved", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ songId, title, artist, source, tabType }),
        });
        if (!res.ok) throw new Error("Could not save");
        setSaved(true);
      }
    } catch {
      setError("Save failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className={`rounded-md border px-3 py-1.5 text-sm font-semibold transition ${
          saved
            ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--control-fg)]"
            : "border-[var(--border-strong)] bg-[var(--bg-soft)] text-[var(--fg)] hover:border-[var(--accent)]"
        }`}
      >
        {busy ? "…" : saved ? "Saved" : "Save tab"}
      </button>
      {error && <span className="text-xs text-[var(--red)]">{error}</span>}
    </div>
  );
}
