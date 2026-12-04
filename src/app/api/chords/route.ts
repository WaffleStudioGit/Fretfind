import { chordDbStats, searchChords } from "@/lib/chords";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const chords = searchChords(q);
  return Response.json(
    { chords, stats: chordDbStats() },
    { headers: { "cache-control": "public, max-age=3600" } },
  );
}
