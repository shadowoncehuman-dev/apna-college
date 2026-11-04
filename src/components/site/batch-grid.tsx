import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { Batch } from "@/lib/types";
import { BatchCard } from "./batch-card";

type Props = {
  batches: Batch[];
  onOpen: (id: string) => void;
};

export function BatchGrid({ batches, onOpen }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();
    if (!searchTerm) return batches;
    return batches.filter((batch) => batch.name.toLowerCase().includes(searchTerm));
  }, [batches, query]);

  return (
    <section id="batches" className="mb-16 scroll-mt-24">
      <div className="section-header flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="section-kicker">Pick up something new</p>
          <h2 className="text-premium-title text-foreground">The course library.</h2>
        </div>

        <label
          className="search-wrap relative block w-full sm:max-w-sm"
          aria-label="Search courses"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#89878f]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try “Sigma” or “Web Development”"
            className="w-full py-3 pl-11 pr-10 text-sm placeholder:text-[#aaa8a1]"
            type="search"
            aria-label="Search courses by name"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#77766f] transition-colors hover:bg-[#efeee9] hover:text-[#20201e]"
              aria-label="Clear search"
              type="button"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
      </div>

      <p className="mb-4 text-xs font-medium text-[#89878f]" aria-live="polite">
        {query
          ? `${filtered.length} ${filtered.length === 1 ? "course" : "courses"} found`
          : `${batches.length} courses to explore`}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d9d7d0] bg-white/70 px-6 py-14 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#f0effd] text-[#6258e8]">
            <Search className="h-5 w-5" />
          </div>
          <p className="font-semibold text-foreground">No courses found</p>
          <p className="mt-1 text-sm text-[#77766f]">
            Try a different search, or clear the search field.
          </p>
          {query && (
            <button
              className="btn-secondary mt-4 rounded-xl text-sm"
              onClick={() => setQuery("")}
              type="button"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="batch-grid">
          {filtered.map((batch, index) => (
            <BatchCard key={batch.id} batch={batch} onOpen={onOpen} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
