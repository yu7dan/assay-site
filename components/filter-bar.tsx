"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";

/**
 * A row of counted filter chips, then a search field, then the result count.
 *
 * Lifted from the information architecture of the reference the owner pointed
 * at: every listing page there opens with breadcrumb → kicker → title →
 * explanation → filter chips with counts → search → "N results" → grid. The
 * count next to each chip is what makes it work — a reader can see the size of
 * the thing before committing to a filter, and an empty category is visible as
 * `0` rather than as a dead link.
 *
 * The chips are the filter state; the search narrows within it. Both are
 * client-side because the collections here are tens of rows, not thousands, and
 * a page that reloads to filter four items is worse than one that does not.
 */
export type Facet = { label: string; count: number };

export function FilterBar({
  facets,
  active,
  onActive,
  query,
  onQuery,
  placeholder,
  total,
}: {
  facets: Facet[];
  active: string;
  onActive: (label: string) => void;
  query?: string;
  onQuery?: (q: string) => void;
  placeholder?: string;
  total: number;
}) {
  return (
    <div className="filter-bar">
      <div className="filter-facets" role="tablist" aria-label="Filter">
        {facets.map((f) => (
          <button
            key={f.label}
            type="button"
            role="tab"
            aria-selected={active === f.label}
            data-active={active === f.label}
            onClick={() => onActive(f.label)}
            className="filter-chip"
          >
            <span className="filter-chip-label">{f.label}</span>
            <span className="filter-chip-count">{f.count}</span>
          </button>
        ))}
      </div>

      {onQuery ? (
        <div className="filter-search">
          <Search size={15} strokeWidth={1.8} aria-hidden className="filter-search-icon" />
          <input
            type="search"
            value={query ?? ""}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={placeholder ?? "Search"}
            aria-label={placeholder ?? "Search"}
            className="filter-input"
          />
        </div>
      ) : null}

      <p className="filter-count" aria-live="polite">
        {total} {total === 1 ? "result" : "results"}
      </p>
    </div>
  );
}

/** Split a collection into facets plus an "All" entry, and filter it. */
export function useFiltered<T>(
  items: T[],
  facetOf: (item: T) => string,
  searchOf: (item: T) => string,
  allLabel = "All",
) {
  const [active, setActive] = useState(allLabel);
  const [query, setQuery] = useState("");

  const facets = useMemo<Facet[]>(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const key = facetOf(item);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const out: Facet[] = [{ label: allLabel, count: items.length }];
    for (const [label, count] of [...counts.entries()].sort((a, b) => b[1] - a[1])) {
      out.push({ label, count });
    }
    return out;
  }, [items, facetOf, allLabel]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (active !== allLabel && facetOf(item) !== active) return false;
      if (!q) return true;
      return searchOf(item).toLowerCase().includes(q);
    });
  }, [items, active, query, facetOf, searchOf, allLabel]);

  return { facets, active, setActive, query, setQuery, filtered };
}
