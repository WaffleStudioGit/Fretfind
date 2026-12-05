"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  getCustomTab,
  listCustomTabs,
  saveCustomTab,
  type CustomTab,
} from "@/lib/practice-store";

function newId() {
  return `custom-${Date.now().toString(36)}`;
}

export default function EditorPage() {
  const [tabs, setTabs] = useState<CustomTab[]>([]);
  const [id, setId] = useState(newId());
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [body, setBody] = useState(
    "Verse\nG        C       D\nYour lyrics and chords here\n\nMelody tab\ne|------3----0---------|\nB|----0---0----1-------|\nG|--0-----------0------|\nD|---------------------|\nA|---------------------|\nE|---------------------|",
  );
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    setTabs(listCustomTabs());
  }, []);

  const previewLines = useMemo(() => body.split("\n"), [body]);

  function load(tabId: string) {
    const tab = getCustomTab(tabId);
    if (!tab) return;
    setId(tab.id);
    setTitle(tab.title);
    setArtist(tab.artist);
    setBody(tab.body);
  }

  function onSave() {
    if (!title.trim()) {
      setStatus("Title required");
      return;
    }
    const saved = saveCustomTab({
      id,
      title: title.trim(),
      artist: artist.trim() || "Unknown",
      body,
    });
    setTabs(listCustomTabs());
    setId(saved.id);
    setStatus("Saved locally");
    window.setTimeout(() => setStatus(null), 1500);
  }

  function onNew() {
    setId(newId());
    setTitle("");
    setArtist("");
    setBody("");
  }

  return (
    <div className="shell py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Custom tab editor
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-dim)]">
            Draft practice sheets in this browser. Guitar-only — bass/ukulele stay stubbed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="tool-btn" onClick={onNew}>
            New
          </button>
          <button type="button" className="tool-btn" onClick={onSave}>
            Save
          </button>
          {status && <span className="text-sm text-[var(--aqua)]">{status}</span>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.2fr)]">
        <div className="space-y-3">
          <label className="block text-xs uppercase tracking-wide text-[var(--fg-muted)]">
            Title
            <input
              className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-3 py-2 text-sm text-[var(--fg)]"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="block text-xs uppercase tracking-wide text-[var(--fg-muted)]">
            Artist
            <input
              className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-3 py-2 text-sm text-[var(--fg)]"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
            />
          </label>
          <label className="block text-xs uppercase tracking-wide text-[var(--fg-muted)]">
            Body
            <textarea
              className="mt-1 min-h-[22rem] w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] px-3 py-2 font-[family-name:var(--font-mono)] text-sm text-[var(--fg)]"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
          {tabs.length > 0 && (
            <div>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--fg-muted)]">
                Saved drafts
              </h2>
              <ul className="space-y-1.5">
                {tabs.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-3 py-2 text-left text-sm hover:border-[var(--accent)]"
                      onClick={() => load(t.id)}
                    >
                      <span className="font-medium text-[var(--fg)]">{t.title}</span>
                      <span className="mt-0.5 block text-xs text-[var(--fg-muted)]">{t.artist}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-soft)] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">Preview</h2>
            <Link href="/tools/" className="text-sm text-[var(--aqua)] hover:underline">
              Practice tools
            </Link>
          </div>
          <p className="mb-3 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--fg)]">
            {title || "Untitled"}
          </p>
          <p className="mb-4 text-sm text-[var(--fg-muted)]">{artist || "Unknown artist"}</p>
          <div className="space-y-1 font-[family-name:var(--font-mono)] text-sm text-[var(--fg)]">
            {previewLines.map((line, i) => (
              <p key={i} className={line.trim() ? "whitespace-pre-wrap" : "h-2"}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
