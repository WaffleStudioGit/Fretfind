import { ChordDiagram } from "./ChordDiagram";
import { SaveTabButton } from "./SaveTabButton";
import { formatTuning } from "@/lib/songsterr";
import type { ChordVoicing, SheetSection, TabDetail } from "@/lib/types";

type Props = {
  tab: TabDetail;
  voicings: ChordVoicing[];
  saved?: boolean;
};

function isTabStaff(lines: string[]): boolean {
  const staff = lines.filter((l) => /^[eBGDAE]\|/.test(l.trim()));
  return staff.length >= 4;
}

function TabStaff({ section }: { section: SheetSection }) {
  const preamble: string[] = [];
  const staff: string[] = [];
  const postamble: string[] = [];
  let seenStaff = false;

  for (const line of section.lines) {
    const trimmed = line.trim();
    const isStaff = /^[eBGDAE]\|/.test(trimmed);
    if (isStaff) {
      seenStaff = true;
      staff.push(line);
      continue;
    }
    if (!seenStaff) {
      if (trimmed) preamble.push(line);
      continue;
    }
    if (trimmed) postamble.push(line);
  }

  if (!isTabStaff(staff)) {
    return (
      <pre className="tab-pre overflow-x-auto p-4 font-[family-name:var(--font-mono)] text-[13px] leading-[1.55] text-[var(--fg)] md:text-[14px]">
        {section.lines.join("\n")}
      </pre>
    );
  }

  return (
    <div className="tab-sheet">
      {preamble.length > 0 && (
        <div className="border-b border-[var(--border)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--yellow)] md:text-sm">
          {preamble.map((l) => (
            <div key={l} className="whitespace-pre">
              {l}
            </div>
          ))}
        </div>
      )}
      <pre className="tab-pre overflow-x-auto px-4 py-3 font-[family-name:var(--font-mono)] text-[13px] leading-[1.45] tracking-wide text-[var(--fg)] md:text-[14px]">
        {staff.join("\n")}
      </pre>
      {postamble.length > 0 && (
        <p className="border-t border-[var(--border)] px-4 py-2 text-xs text-[var(--fg-dim)]">
          {postamble.join(" ")}
        </p>
      )}
    </div>
  );
}

function SectionBlock({ section }: { section: SheetSection }) {
  const tabby = isTabStaff(section.lines);
  return (
    <section className="tab-section">
      <div className="mb-2 flex items-baseline gap-3">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-[var(--accent)] md:text-xl">
          {section.name}
        </h2>
        <div className="h-px flex-1 bg-[var(--border)]" aria-hidden />
      </div>
      {tabby ? (
        <div className="overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-deep)] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--fg)_6%,transparent)]">
          <TabStaff section={section} />
        </div>
      ) : (
        <div className="rounded-md border border-[var(--border)] bg-[var(--bg-raised)] px-4 py-3">
          <div className="space-y-1 font-[family-name:var(--font-mono)] text-[13px] leading-relaxed text-[var(--fg)] md:text-sm">
            {section.lines.map((line, i) => (
              <p
                key={`${section.name}-${i}`}
                className={line.trim() ? "whitespace-pre-wrap" : "h-2"}
              >
                {line}
              </p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function TabViewer({ tab, voicings, saved = false }: Props) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent)]">
            {tab.tabTypes
              .filter((t) => t !== "bass")
              .join(" · ")}
            {tab.sample ? " · sample" : ""}
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--fg)] md:text-4xl">
            {tab.title}
          </h1>
          <p className="mt-1 text-lg text-[var(--fg-dim)]">{tab.artist}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SaveTabButton
            songId={tab.id}
            title={tab.title}
            artist={tab.artist}
            source={tab.source}
            tabType={tab.tabTypes[0] ?? "chords"}
            initiallySaved={saved}
          />
          {tab.songsterrUrl && (
            <a
              href={tab.songsterrUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-[var(--aqua)] underline-offset-2 hover:underline"
            >
              Open on Songsterr
            </a>
          )}
        </div>
      </div>

      {voicings.length > 0 && (
        <section className="sticky top-[3.25rem] z-30 -mx-4 mt-4 overflow-x-auto border-y border-[var(--border)] bg-[var(--bg)]/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-md md:border">
          <div className="mb-2 text-xs uppercase tracking-wide text-[var(--fg-dim)]">
            Chord diagrams
          </div>
          <div className="flex min-w-max gap-4">
            {voicings.map((chord) => (
              <ChordDiagram
                key={chord.symbol}
                symbol={chord.symbol}
                position={chord.positions[0]}
              />
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="space-y-7">
          {tab.sections.map((section) => (
            <SectionBlock key={section.name} section={section} />
          ))}
          {tab.attribution && (
            <p className="text-xs text-[var(--fg-dim)]">{tab.attribution}</p>
          )}
        </div>

        <aside className="h-fit rounded-md border border-[var(--border)] bg-[var(--bg-soft)] p-4">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--fg)]">
            Guitar tracks
          </h3>
          <ul className="mt-3 space-y-3">
            {tab.tracks.map((track) => (
              <li
                key={`${track.name}-${track.hash ?? track.instrument}`}
                className="border-b border-[var(--border)] pb-3 last:border-0 last:pb-0"
              >
                <div className="font-medium text-[var(--fg)]">{track.name}</div>
                <div className="text-xs text-[var(--fg-dim)]">{track.instrument}</div>
                <div className="text-xs text-[var(--aqua)]">
                  {formatTuning(track.tuning)}
                </div>
                {track.difficulty != null && (
                  <div className="text-xs text-[var(--fg-dim)]">
                    Difficulty {track.difficulty}
                  </div>
                )}
              </li>
            ))}
            {tab.tracks.length === 0 && (
              <li className="text-xs text-[var(--fg-dim)]">No guitar tracks listed.</li>
            )}
          </ul>
        </aside>
      </div>
    </article>
  );
}
