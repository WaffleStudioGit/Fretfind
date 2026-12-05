"use client";

import { useEffect, useState } from "react";
import { getNote, setNote, syncPracticeCloud } from "@/lib/practice-store";
import { useAuth } from "@/components/AuthProvider";

type Props = {
  songId: string;
};

export function PracticeNotes({ songId }: Props) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setText(getNote(songId));
  }, [songId]);

  function persist(next: string) {
    setText(next);
    setNote(songId, next);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1200);
    syncPracticeCloud(Boolean(user));
  }

  return (
    <section className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-3 print:hidden">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg-muted)]">
          Practice notes
        </h3>
        <span className="text-[10px] text-[var(--fg-muted)]">
          {saved ? "Saved" : user ? "Syncs when signed in" : "Local only"}
        </span>
      </div>
      <textarea
        className="min-h-[5.5rem] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] outline-none focus:border-[var(--accent)]"
        placeholder="Fingerings, reminders, section goals…"
        value={text}
        onChange={(e) => persist(e.target.value)}
      />
    </section>
  );
}
