"use client";

import { useEffect, useState } from "react";
import { locations, type Location } from "@/lib/locations";
import { filterLocations } from "@/lib/search";

export default function SearchPanel() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Location[]>([]);

  useEffect(() => {
    setResults(filterLocations(query, locations));
  }, [query]);

  function handleSubmit() {
    setResults(filterLocations(query, locations));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  }

  function handleSelect(loc: Location) {
    console.log("Selected --->", loc);
    setQuery("");
  }

  return (
    <section className="p-5 border rounded-xl border-slate-800 bg-slate-900">
      <h2 className="mb-3 text-lg font-semibold">Search</h2>

      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search for a place…"
          className="w-full px-3 py-2 border rounded-lg border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-600"
          aria-autocomplete="list"
          aria-controls="search-results"
          autoComplete="off"
        />
        <button
          className="px-3 py-2 border rounded-lg border-slate-700 hover:bg-slate-800"
          onClick={handleSubmit}
        >
          Search
        </button>
      </div>

      {query &&
        (results.length > 0 ? (
          <ul
            id="search-results"
            className="p-1 mt-3 overflow-auto text-sm list-none border rounded-lg max-h-64 border-slate-800 bg-slate-900 text-slate-100"
          >
            {results.map((loc) => (
              <li
                key={`${loc.name}-${loc.countryCode}`}
                className="px-3 py-2 rounded-md cursor-pointer hover:bg-slate-800"
                onClick={() => handleSelect(loc)}
              >
                {loc.name}
                {", "}
                <span className="text-slate-400">{loc.countryCode}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-400">No matches</p>
        ))}
    </section>
  );
}
