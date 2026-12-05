"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { addSave, checkSaved, deleteSave, SaveAuthError } from "@/lib/saves";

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
  const { ready, user, dbAvailable } = useAuth();
  const loggedIn = Boolean(user);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!ready || !loggedIn) {
        if (!cancelled) setSaved(false);
        return;
      }
      const isOn = await checkSaved(songId, true);
      if (!cancelled) setSaved(isOn || initiallySaved);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [initiallySaved, songId, ready, loggedIn]);

  if (ready && !loggedIn) {
    const href = dbAvailable ? "/account/?next=/saved/" : "/account/";
    return (
      <div className="inline-flex flex-col items-start gap-1">
        <Link
          href={href}
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--fg)] transition hover:border-[var(--accent)]"
        >
          Sign in to save
        </Link>
        <span className="text-xs text-[var(--fg-dim)]">Favorites need an account.</span>
      </div>
    );
  }

  async function toggle() {
    if (!loggedIn) return;
    setBusy(true);
    setError(null);
    try {
      if (saved) {
        await deleteSave(songId, true);
        setSaved(false);
      } else {
        await addSave({ songId, title, artist, source, tabType }, true);
        setSaved(true);
      }
    } catch (err) {
      if (err instanceof SaveAuthError) {
        setError("Sign in required.");
        setSaved(false);
      } else {
        setError("Save failed");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={busy || !ready}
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
