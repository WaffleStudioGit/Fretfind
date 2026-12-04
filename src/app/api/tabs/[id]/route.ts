import { getChords } from "@/lib/chords";
import { getTab } from "@/lib/songsterr";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const tab = await getTab(decodeURIComponent(id));
  if (!tab) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
  const voicings = getChords(tab.chords);
  return Response.json(
    { tab, voicings },
    { headers: { "cache-control": "private, no-store" } },
  );
}
