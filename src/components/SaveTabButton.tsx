"use client";

import { useEffect, useState } from "react";
import { isSaved, removeSavedTab, saveTab } from "@/lib/local-saves";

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

  useEffect(() => {
    setSaved(initiallySaved || isSaved(songId));
  }, [initiallySaved, songId]);

  function toggle() {
    setBusy(true);
    setError(null);
    try {
      if (saved) {
        removeSavedTab(songId);
        setSaved(false);
      } else {
        saveTab({ songId, title, artist, source, tabType });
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
