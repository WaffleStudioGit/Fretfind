import { searchTabs } from "@/lib/songsterr";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const instrument = searchParams.get("instrument") ?? "all";
  const payload = await searchTabs(q, instrument);
  return Response.json(payload, {
    headers: { "cache-control": "private, no-store" },
  });
}
