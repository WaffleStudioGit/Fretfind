import Link from "next/link";
import { notFound } from "next/navigation";
import { TabViewer } from "@/components/TabViewer";
import { getChords } from "@/lib/chords";
import { sql } from "@/lib/db";
import { getTab } from "@/lib/songsterr";
import { getIdentity } from "../../../../cursor/identity";
import { headers } from "next/headers";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function TabPage({ params }: Props) {
  const { id } = await params;
  const tab = await getTab(decodeURIComponent(id));
  if (!tab) notFound();

  const voicings = getChords(tab.chords);
  const identity = await getIdentity(await headers());
  let saved = false;
  if (identity.verified) {
    const rows = await sql<{ n: string }>(
      `select 1::text as n from saved_tabs where owner_sub = $1 and song_id = $2 limit 1`,
      [identity.sub, tab.id],
    );
    saved = rows.length > 0;
  }

  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <Link href="/search" className="text-sm text-[var(--fg-dim)] hover:text-[var(--aqua)]">
          ← Back to search
        </Link>
      </div>
      <TabViewer tab={tab} voicings={voicings} saved={saved} />
    </div>
  );
}
