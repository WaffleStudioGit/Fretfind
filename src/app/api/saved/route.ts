import { requireIdentity } from "../../../../cursor/identity";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

type SavedRow = {
  id: string;
  song_id: string;
  title: string;
  artist: string;
  source: string;
  tab_type: string;
  created_at: string;
};

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const rows = await sql<SavedRow>(
    `select id::text, song_id, title, artist, source, tab_type, created_at::text
     from saved_tabs
     where owner_sub = $1
     order by created_at desc`,
    [identity.sub],
  );

  return Response.json(
    { saved: rows },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const body = (await request.json().catch(() => null)) as {
    songId?: string;
    title?: string;
    artist?: string;
    source?: string;
    tabType?: string;
  } | null;

  if (!body?.songId || !body.title || !body.artist) {
    return Response.json({ error: "invalid_body" }, { status: 400 });
  }

  await sql(
    `insert into saved_tabs (owner_sub, song_id, title, artist, source, tab_type)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (owner_sub, song_id) do update set
       title = excluded.title,
       artist = excluded.artist,
       source = excluded.source,
       tab_type = excluded.tab_type`,
    [
      identity.sub,
      body.songId,
      body.title,
      body.artist,
      body.source ?? "songsterr",
      body.tabType ?? "chords",
    ],
  );

  return Response.json(
    { ok: true },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function DELETE(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  const songId = new URL(request.url).searchParams.get("songId");
  if (!songId) {
    return Response.json({ error: "missing_song_id" }, { status: 400 });
  }

  await sql(`delete from saved_tabs where owner_sub = $1 and song_id = $2`, [
    identity.sub,
    songId,
  ]);

  return Response.json(
    { ok: true },
    { headers: { "cache-control": "private, no-store" } },
  );
}
