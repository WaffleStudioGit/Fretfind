import { ResultsList } from "@/components/ResultsList";
import { SearchForm } from "@/components/SearchForm";
import { searchTabs } from "@/lib/songsterr";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const { results, mode, notice } = await searchTabs(q);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Search tabs
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-dim)]">
            {notice ?? "Results"}
            {mode === "live" ? " · live API" : " · demo catalog"}
          </p>
        </div>
        <SearchForm initialQuery={q} />
      </div>

      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        {["chords", "tabs", "bass", "demo"].map((chip) => (
          <span
            key={chip}
            className="rounded border border-[var(--border)] px-2 py-1 uppercase tracking-wide text-[var(--fg-dim)]"
          >
            {chip}
          </span>
        ))}
      </div>

      <ResultsList results={results} />
    </div>
  );
}
