import { ChordDiagram } from "./ChordDiagram";
import { SaveTabButton } from "./SaveTabButton";
import { formatTuning } from "@/lib/songsterr";
import type { ChordVoicing, TabDetail } from "@/lib/types";

type Props = {
  tab: TabDetail;
  voicings: ChordVoicing[];
  saved?: boolean;
};

export function TabViewer({ tab, voicings, saved = false }: Props) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-6 md:py-8">
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-[var(--accent)]">
            {tab.tabTypes.join(" · ")}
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

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div className="space-y-6">
          {tab.sections.map((section) => (
            <section key={section.name}>
              <h2 className="mb-2 font-[family-name:var(--font-display)] text-xl text-[var(--yellow)]">
                [{section.name}]
              </h2>
              <pre className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--bg-raised)] p-4 font-[family-name:var(--font-mono)] text-[13px] leading-relaxed text-[var(--fg)] md:text-sm">
                {section.lines.join("\n")}
              </pre>
            </section>
          ))}
          {tab.attribution && (
            <p className="text-xs text-[var(--fg-dim)]">{tab.attribution}</p>
          )}
        </div>

        <aside className="h-fit rounded-md border border-[var(--border)] bg-[var(--bg-soft)] p-4">
          <h3 className="text-sm font-semibold text-[var(--fg)]">
            Guitar &amp; bass tracks
          </h3>
          <ul className="mt-3 space-y-3">
            {tab.tracks.map((track) => (
              <li key={`${track.name}-${track.hash ?? track.instrument}`} className="text-sm">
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
          </ul>
        </aside>
      </div>
    </article>
  );
}
