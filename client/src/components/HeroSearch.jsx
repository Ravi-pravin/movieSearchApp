import { Search, X, Clock, Trash2, SlidersHorizontal } from 'lucide-react';

export function HeroSearch({
  query,
  onQueryChange,
  typeFilter,
  onTypeChange,
  yearFilter,
  onYearChange,
  onSubmitSearch,
  onClearSearch,
  recentSearches,
  onSelectRecent,
  onDeleteRecent,
  onClearRecent,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitSearch();
  };

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      {/* LCP Hero Background Image with fetchPriority="high" */}
      <img
        src="/assets/bg.jpg"
        alt=""
        aria-hidden="true"
        fetchPriority="high"
        width={1920}
        height={1080}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#09090d]/70 via-[#09090d]/80 to-[#09090d]"
      />

      <div className="relative mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#e50914]/30 bg-[#e50914]/10 px-3.5 py-1 text-xs font-semibold text-red-300 backdrop-blur-sm">
          <span>Full-Stack MERN</span>
          <span aria-hidden="true">•</span>
          <span>Live OMDb Proxy & MongoDB Watchlist</span>
        </div>

        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
          Discover, Track &amp; Review{' '}
          <span className="bg-gradient-to-r from-[#e50914] to-orange-400 bg-clip-text text-transparent">
            Cinema
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm text-zinc-300 sm:text-base">
          Search thousands of films and series with instant filtering, curate your personal
          watchlist, and publish ratings backed by MongoDB.
        </p>

        {/* Search & Filter Form */}
        <form onSubmit={handleSubmit} className="mx-auto mt-8 max-w-3xl" role="search">
          <div className="flex flex-col gap-2.5 rounded-2xl border border-white/15 bg-zinc-950/85 p-2.5 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <label htmlFor="movie-search-input" className="visually-hidden">
                Search movies or series
              </label>
              <input
                id="movie-search-input"
                type="search"
                enterKeyHint="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="Search movies & series (e.g. Interstellar)..."
                className="w-full rounded-xl bg-white/5 py-3 pr-9 pl-11 text-sm text-white placeholder-zinc-400 outline-none ring-1 ring-transparent transition focus:bg-white/10 focus:ring-[#e50914]"
              />
              {query && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex items-center">
                <SlidersHorizontal
                  className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-400"
                  aria-hidden="true"
                />
                <label htmlFor="movie-type-filter" className="visually-hidden">
                  Filter by media type
                </label>
                <select
                  id="movie-type-filter"
                  value={typeFilter}
                  onChange={(e) => onTypeChange(e.target.value)}
                  className="rounded-xl border border-white/10 bg-zinc-900 py-3 pr-7 pl-8 text-xs font-medium text-zinc-200 outline-none transition focus:border-[#e50914]"
                >
                  <option value="">All Types</option>
                  <option value="movie">Movies</option>
                  <option value="series">Series</option>
                  <option value="episode">Episodes</option>
                </select>
              </div>

              <label htmlFor="movie-year-filter" className="visually-hidden">
                Filter by release year
              </label>
              <input
                id="movie-year-filter"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={yearFilter}
                onChange={(e) => onYearChange(e.target.value.replace(/[^\d]/g, ''))}
                placeholder="Year"
                className="w-20 rounded-xl border border-white/10 bg-zinc-900 px-3 py-3 text-center text-xs font-medium text-zinc-200 placeholder-zinc-500 outline-none transition focus:border-[#e50914]"
              />

              <button
                type="submit"
                className="rounded-xl bg-[#e50914] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#e50914]/30 transition hover:bg-[#f6121d] active:scale-[0.98]"
              >
                Search
              </button>
            </div>
          </div>
        </form>

        {/* Recent Search Chips */}
        {recentSearches.length > 0 && (
          <div className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Recent:
            </span>
            {recentSearches.map((item) => (
              <div
                key={item._id || item.query}
                className="inline-flex items-center overflow-hidden rounded-full border border-white/10 bg-white/5 text-xs text-zinc-200 transition hover:border-white/25"
              >
                <button
                  type="button"
                  onClick={() => onSelectRecent(item)}
                  className="px-3 py-1 hover:text-white"
                >
                  {item.query}
                  {item.year ? ` (${item.year})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRecent(item)}
                  aria-label={`Remove ${item.query} from recent searches`}
                  className="border-l border-white/10 px-2 py-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={onClearRecent}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-zinc-500 transition hover:text-red-300"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              Clear
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
