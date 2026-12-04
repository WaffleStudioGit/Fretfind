import Link from "next/link";
import { getIdentity } from "../../../cursor/identity";
import { sql } from "@/lib/db";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

type SavedRow = {
  song_id: string;
  title: string;
  artist: string;
  source: string;
  tab_type: string;
  created_at: string;
};

export default async function SavedPage() {
  const identity = await getIdentity(await headers());

  if (!identity.verified) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
          My tabs
        </h1>
        <p className="mt-3 text-[var(--fg-dim)]">
          Sign in by opening Fretfind as a private or team Cursor app to save
          favorites. Locally you are simulated as a signed-in viewer once the
          identity helper is active.
        </p>
      </div>
    );
  }

  const rows = await sql<SavedRow>(
    `select song_id, title, artist, source, tab_type, created_at::text
     from saved_tabs
     where owner_sub = $1
     order by created_at desc`,
    [identity.sub],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
        My tabs
      </h1>
      <p className="mt-1 text-sm text-[var(--fg-dim)]">
        Saved for {identity.name || "you"}
        {identity.simulated ? " (simulated local viewer)" : ""}.
      </p>

      {rows.length === 0 ? (
        <p className="mt-8 rounded-md border border-[var(--border)] bg-[var(--bg-soft)] px-4 py-8 text-center text-[var(--fg-dim)]">
          No saved tabs yet.{" "}
          <Link href="/search" className="text-[var(--accent)] hover:underline">
            Search and save one
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-[var(--border)] overflow-hidden rounded-md border border-[var(--border)] bg-[var(--bg-raised)]">
          {rows.map((row) => (
            <li key={row.song_id}>
              <Link
                href={`/tab/${encodeURIComponent(row.song_id)}`}
                className="flex flex-col gap-1 px-4 py-3 hover:bg-[var(--bg-soft)] md:flex-row md:items-center md:justify-between"
              >
                <span>
                  <span className="font-medium text-[var(--fg)]">{row.title}</span>
                  <span className="mt-0.5 block text-sm text-[var(--fg-dim)]">
                    {row.artist}
                  </span>
                </span>
                <span className="text-xs uppercase tracking-wide text-[var(--aqua)]">
                  {row.tab_type} · {row.source}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
