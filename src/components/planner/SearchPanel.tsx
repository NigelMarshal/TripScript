"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useDebounce } from "react-use";
import { useTranslations } from "next-intl";
import { MAX_QUERY_LENGTH, type Place } from "@/lib/places";

type Props = {
  lang: string;
  onSelect?: (place: Place) => void;
  excludeIds?: Set<string>;
};

export default function SearchPanel({ lang, onSelect, excludeIds }: Props) {
  const t = useTranslations("SearchPanel");

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedOnce, setFetchedOnce] = useState(false);
  // Goes up when the user retries a failed search, the text may still be the same
  const [retries, setRetries] = useState(0);

  // for aria-controls on input/ prevent hydration mismatch
  const listId = useId();
  // Persist across renders to cancel ongoing req
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Set the 200ms but can increase if clicking search is a priority to trigger immediately
  useDebounce(() => setDebouncedQuery(query), 200, [query]);

  // Quick helper function to state reset
  const resetSearch = () => {
    setResults([]);
    setError(null);
    setFetchedOnce(false);
    abortRef.current?.abort();
  };

  useEffect(() => {
    const search = async () => {
      const query = debouncedQuery.trim();
      if (!query) {
        resetSearch();
        return;
      }

      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;

      try {
        setLoading(true);
        setError(null);

        const url = new URL("/api/search", window.location.origin);
        url.searchParams.set("q", query);
        url.searchParams.set("lang", lang);
        url.searchParams.set("limit", "8");

        const res = await fetch(url.toString(), { signal: ac.signal });
        if (!res.ok) throw new Error("bad_response");

        const data = (await res.json()) as { places: Place[]; error?: string };
        setResults(data.places ?? []);
        setFetchedOnce(true);
        if (data.error) setError("search_failed");
      } catch (e) {
        if (!(e instanceof DOMException && e.name === "AbortError")) {
          setResults([]);
          setFetchedOnce(true);
          setError("network_error");
        }
      } finally {
        // A cancelled request leaves "loading" to the newer one
        if (abortRef.current === ac) setLoading(false);
      }
    };

    search();
    return () => abortRef.current?.abort();
  }, [debouncedQuery, lang, retries]);

  const handlePick = (place: Place) => {
    onSelect?.(place);
    setQuery("");
  };

  // If excludeIds is provided then keep results whose id is not in the set
  const visibleResults = excludeIds
    ? results.filter((place) => !excludeIds.has(place.id))
    : results;

  const showResults = query !== "" && visibleResults.length > 0;

  // Show no matches if:
  // User has typed, made at least one request that did not fail, not loading and no visible results
  const showNoMatches =
    query && fetchedOnce && !loading && !error && visibleResults.length === 0;

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
      <h2 className="mb-3 text-lg font-semibold">{t("title")}</h2>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setDebouncedQuery(query); // run immediately if user clicks Search
          if (error) setRetries((n) => n + 1);
        }}
        role="search"
        aria-labelledby="search-label"
      >
        <label id="search-label" htmlFor="search-input" className="sr-only">
          {t("title")}
        </label>
        <input
          id="search-input"
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("placeholder")}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-600"
          aria-controls={showResults ? listId : undefined}
          autoComplete="off"
          maxLength={MAX_QUERY_LENGTH}
        />

        <button
          type="submit"
          className="w-28 flex-none whitespace-nowrap rounded-lg border border-slate-700 px-3 py-2 text-center hover:bg-slate-800 disabled:opacity-50"
          disabled={loading}
        >
          {/* Reuse the same label; add ellipsis while loading */}
          {loading ? `${t("button")}…` : t("button")}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-2 text-xs text-amber-400">
          {error === "network_error" ? t("network_error") : t("search_failed")}
        </p>
      )}

      {showResults && (
        <ul
          id={listId}
          aria-label={t("title")}
          aria-busy={loading || undefined}
          className="mt-3 max-h-64 list-none overflow-auto rounded-lg border border-slate-800 bg-slate-900 p-1 text-sm text-slate-100"
        >
          {visibleResults.map((place, i) => (
            <li key={`${place.id}-${place.lat}-${place.lng}-${i}`}>
              <button
                type="button"
                className="w-full cursor-pointer rounded-md px-3 py-2 text-left wrap-anywhere hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-600"
                onClick={(e) => {
                  handlePick(place);
                  // The list goes away. From the keyboard (detail 0), go back to the input
                  if (e.detail === 0) inputRef.current?.focus();
                }}
              >
                {place.displayName}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Always there, so that a screen reader reads out what changes in it */}
      <div role="status">
        {showResults && !loading && (
          <p className="sr-only">
            {t("results_count", { count: visibleResults.length })}
          </p>
        )}
        {showNoMatches && (
          <p className="mt-3 text-sm text-slate-400">
            {results.length > 0 ? t("all_added") : t("no_matches")}
          </p>
        )}
      </div>
    </section>
  );
}
