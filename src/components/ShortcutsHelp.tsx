"use client";

import { useEffect } from "react";

const ROWS: { keys: string; action: string }[] = [
  { keys: "[  ]", action: "Transpose chords down / up" },
  { keys: "+  −", action: "Larger / smaller tab font" },
  { keys: "M", action: "Start/stop metronome" },
  { keys: "A", action: "Toggle auto-scroll" },
  { keys: "C", action: "Copy chord progression" },
  { keys: "S", action: "Toggle stage / darkroom" },
  { keys: "L", action: "Toggle lefty diagrams" },
  { keys: "N", action: "Toggle Tabs / Notes sheet" },
  { keys: "P", action: "Print / PDF view" },
  { keys: "?", action: "Toggle this help" },
];

type Props = {
  open: boolean;
  onClose: () => void;
};

export function ShortcutsHelp({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-md border border-[var(--border-strong)] bg-[var(--bg-raised)] p-4 shadow-[var(--shadow)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
            Keyboard shortcuts
          </h2>
          <button type="button" className="tool-btn tool-btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
        <ul className="space-y-2 text-sm">
          {ROWS.map((row) => (
            <li
              key={row.keys}
              className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-2 last:border-0"
            >
              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-soft)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs text-[var(--fg)]">
                {row.keys}
              </kbd>
              <span className="text-[var(--fg-muted)]">{row.action}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
