"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { TabViewer } from "@/components/TabViewer";
import { getChords } from "@/lib/chords";
import { isSaved } from "@/lib/local-saves";
import { getTab } from "@/lib/songsterr";
import type { ChordVoicing, TabDetail } from "@/lib/types";

function TabInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";

  const [tab, setTab] = useState<TabDetail | null>(null);
  const [voicings, setVoicings] = useState<ChordVoicing[]>([]);
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let cancelled = false;
    if (!id) {
      setStatus("missing");
      return;
    }
    setStatus("loading");
    getTab(decodeURIComponent(id)).then((detail) => {
      if (cancelled) return;
      if (!detail) {
        setTab(null);
        setStatus("missing");
        return;
      }
      setTab(detail);
      setVoicings(getChords(detail.chords));
      setSaved(isSaved(detail.id));
      setStatus("ready");
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-[var(--fg-dim)]">
        Loading tab…
      </div>
    );
  }

  if (status === "missing" || !tab) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
          Tab not found
        </h1>
        <p className="mt-3 text-[var(--fg-dim)]">
          That song id is missing from the demo catalog and Songsterr proxy.
        </p>
        <Link href="/search/" className="mt-6 inline-block text-[var(--aqua)] hover:underline">
          ← Back to search
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mx-auto max-w-6xl px-3 pt-3 sm:px-4 sm:pt-4">
        <Link href="/search/" className="text-sm text-[var(--fg-muted)] hover:text-[var(--aqua)]">
          ← Back to search
        </Link>
      </div>
      <TabViewer tab={tab} voicings={voicings} saved={saved} />
    </div>
  );
}

export default function TabPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-[var(--fg-dim)]">
          Loading tab…
        </div>
      }
    >
      <TabInner />
    </Suspense>
  );
}
