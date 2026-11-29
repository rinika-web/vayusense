"use client";

import { useEffect, useRef, useState } from "react";

type Location = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  state: string;
  timezone: string;
};

type LocationSearchProps = {
  onSelect: (location: Location) => void;
};

export default function LocationSearch({
  onSelect,
}: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Prevent searching again when the user focuses
  // the input after selecting a location.
  const selectedQueryRef = useRef("");

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (
      !isOpen ||
      trimmedQuery.length < 2 ||
      trimmedQuery === selectedQueryRef.current
    ) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/location/search?q=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Location search failed."
          );
        }

        if (!controller.signal.aborted) {
          setLocations(data.locations ?? []);
        }
      } catch (err) {
        if (
          err instanceof Error &&
          err.name !== "AbortError"
        ) {
          setError(err.message);
          setLocations([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  function handleQueryChange(value: string) {
    selectedQueryRef.current = "";

    setQuery(value);
    setLocations([]);
    setLoading(false);
    setError("");
    setIsOpen(true);
  }

  function handleSelect(location: Location) {
    const selectedQuery = `${location.name}, ${location.country}`;

    selectedQueryRef.current = selectedQuery;

    setQuery(selectedQuery);
    setIsOpen(false);
    setLocations([]);
    setLoading(false);
    setError("");

    onSelect(location);
  }

  return (
    <div className="relative w-full max-w-sm">
      <input
        type="text"
        value={query}
        onChange={(event) =>
          handleQueryChange(event.target.value)
        }
        onFocus={() => setIsOpen(true)}
        placeholder="Search city..."
        aria-label="Search for a city"
        role="combobox"
        aria-expanded={isOpen && query.trim().length >= 2}
        aria-controls="location-results"
        aria-autocomplete="list"
        aria-haspopup="listbox"
        className="w-full rounded-lg border border-border bg-white px-4 py-3 text-sm outline-none transition focus:border-primary"
      />

      {isOpen && query.trim().length >= 2 && (
        <div
          id="location-results"
          role="listbox"
          aria-label="Location suggestions"
          className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-border bg-white shadow-lg"
        >
          {loading && (
            <p className="p-4 text-sm text-text-secondary">
              Searching locations...
            </p>
          )}

          {!loading && error && (
            <p className="p-4 text-sm text-danger">
              {error}
            </p>
          )}

          {!loading &&
            !error &&
            locations.length === 0 && (
              <p className="p-4 text-sm text-text-secondary">
                No locations found.
              </p>
            )}

          {!loading &&
            locations.map((location) => (
              <button
                key={location.id}
                id={`location-${location.id}`}
                type="button"
                role="option"
                aria-selected={false}
                onClick={() => handleSelect(location)}
                className="flex w-full flex-col border-b border-border px-4 py-3 text-left transition last:border-0 hover:bg-primary-light"
              >
                <span className="text-sm font-semibold text-foreground">
                  {location.name}
                </span>

                <span className="text-xs text-text-secondary">
                  {[location.state, location.country]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}