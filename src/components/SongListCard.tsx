import Link from "next/link";
import { SongCardArt } from "./SongCardArt";
import { capoLabel } from "@/lib/filters";
import type { CapoUsage } from "@/lib/filters";

type Props = {
  href: string;
  songId: string;
  title: string;
  artist: string;
  sample?: boolean;
  tabTypes?: string[];
  source?: string;
  difficulty?: number | null;
  capoUsage?: CapoUsage;
  compact?: boolean;
};

export function SongListCard({
  href,
  songId,
  title,
  artist,
  sample,
  tabTypes,
  source,
  difficulty,
  capoUsage,
  compact = false,
}: Props) {
  const usage = capoUsage ?? "none";
  return (
    <Link href={href} className={`song-list-card ${compact ? "is-compact" : ""}`}>
      <SongCardArt songId={songId} title={title} />
      <span className="song-list-card-body">
        <span className="song-list-card-title">
          {title}
          {sample ? <span className="song-list-card-sample">sample</span> : null}
        </span>
        <span className="song-list-card-artist">{artist}</span>
        {(tabTypes || source || difficulty != null || capoUsage) && (
          <span className="song-list-card-meta">
            {tabTypes && tabTypes.length > 0 && (
              <span className="song-list-card-types">{tabTypes.join(" · ") || "guitar"}</span>
            )}
            {source ? <span>{source}</span> : null}
            {difficulty != null ? <span>★ {difficulty}</span> : null}
            {capoUsage ? (
              <span
                className={
                  usage === "none"
                    ? "text-[var(--aqua)]"
                    : usage === "optional"
                      ? "text-[var(--yellow)]"
                      : "text-[var(--orange)]"
                }
              >
                {capoLabel(usage)}
              </span>
            ) : null}
          </span>
        )}
      </span>
    </Link>
  );
}
