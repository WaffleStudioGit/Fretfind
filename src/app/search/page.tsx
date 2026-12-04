import { ResultsList } from "@/components/ResultsList";
import { SearchFilters } from "@/components/SearchFilters";
import { SearchForm } from "@/components/SearchForm";
import { searchTabs } from "@/lib/songsterr";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ q?: string; instrument?: string }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const { q = "", instrument } = await searchParams;
  const { results, mode, notice, filter } = await searchTabs(q, instrument);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Search guitar &amp; bass
          </h1>
          <p className="mt-1 text-sm text-[var(--fg-dim)]">
            {notice ?? "Results"}
            {mode === "live" ? " · live API" : " · demo catalog"}
          </p>
        </div>
        <SearchForm initialQuery={q} instrument={filter} />
      </div>

      <SearchFilters query={q} active={filter} />

      <ResultsList results={results} />
    </div>
  );
}
