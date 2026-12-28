import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, SearchX } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { moviesApi, historyApi } from './services/api';
import { Navbar } from './components/Navbar';
import { HeroSearch } from './components/HeroSearch';
import { TrendingCarousel } from './components/TrendingCarousel';
import { MovieCard } from './components/MovieCard';
import { MovieModal } from './components/MovieModal';
import { AuthModal } from './components/AuthModal';
import { WatchlistView } from './components/WatchlistView';
import { MyReviewsView } from './components/MyReviewsView';
import { FreeMoviesView } from './components/FreeMoviesView';
import { ToastContainer } from './components/ToastContainer';

const LOCAL_HISTORY_KEY = 'moviehub_recent_searches';

function readLocalHistory() {
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(items) {
  try {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(items.slice(0, 8)));
  } catch {
    // Ignore storage quota errors
  }
}

function MovieHubShell({ onToast }) {
  const { user, watchlistMap, addToWatchlist, removeFromWatchlist } = useAuth();

  const [activeTab, setActiveTab] = useState('explore');
  const [selectedImdbID, setSelectedImdbID] = useState(null);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [reviewRefreshKey, setReviewRefreshKey] = useState(0);

  // Trending & Search state
  const [trending, setTrending] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [page, setPage] = useState(1);

  const [searchResults, setSearchResults] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [isSearchMode, setIsSearchMode] = useState(false);

  const [recentSearches, setRecentSearches] = useState([]);
  const resultsRef = useRef(null);

  // Load trending movies
  const loadTrending = useCallback(async (signal) => {
    setTrendingLoading(true);
    try {
      const data = await moviesApi.getTrending(signal);
      setTrending(data.movies || []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        onToast('Unable to load trending movies right now.', 'error');
      }
    } finally {
      setTrendingLoading(false);
    }
  }, [onToast]);

  useEffect(() => {
    const controller = new AbortController();
    loadTrending(controller.signal);
    return () => controller.abort();
  }, [loadTrending, reviewRefreshKey]);

  // Load recent search history (MongoDB when logged in, localStorage for guests)
  useEffect(() => {
    let active = true;
    async function loadHistory() {
      if (user) {
        try {
          const data = await historyApi.getAll();
          if (active) setRecentSearches(data.history || []);
        } catch {
          if (active) setRecentSearches([]);
        }
      } else {
        setRecentSearches(readLocalHistory());
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [user]);

  const saveSearchHistory = useCallback(
    async (term, type, year) => {
      const trimmed = term.trim();
      if (!trimmed) return;
      if (user) {
        try {
          await historyApi.record({ query: trimmed, type, year });
          const data = await historyApi.getAll();
          setRecentSearches(data.history || []);
        } catch {
          // Non-critical
        }
      } else {
        const next = [
          { query: trimmed, type, year },
          ...readLocalHistory().filter((i) => i.query.toLowerCase() !== trimmed.toLowerCase()),
        ].slice(0, 8);
        writeLocalHistory(next);
        setRecentSearches(next);
      }
    },
    [user]
  );

  // Debounced live search with AbortController to prevent race conditions
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setIsSearchMode(false);
      setSearchResults([]);
      setTotalResults(0);
      setTotalPages(0);
      setSearchError('');
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchMode(true);
      setSearching(true);
      setSearchError('');

      try {
        const data = await moviesApi.search(
          { q: trimmed, page, type: typeFilter, year: yearFilter },
          controller.signal
        );
        setSearchResults(data.movies || []);
        setTotalResults(data.totalResults || 0);
        setTotalPages(data.totalPages || 0);
        if (data.movies?.length === 0) {
          setSearchError(data.error || `No results found for "${trimmed}".`);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSearchError(err.message || 'Search failed. Please try again.');
          setSearchResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, typeFilter, yearFilter, page, reviewRefreshKey]);

  const handleExplicitSearch = () => {
    if (!query.trim()) return;
    setPage(1);
    saveSearchHistory(query, typeFilter, yearFilter);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleClearSearch = () => {
    setQuery('');
    setTypeFilter('');
    setYearFilter('');
    setPage(1);
    setIsSearchMode(false);
  };

  const handleSelectRecent = (item) => {
    setQuery(item.query);
    setTypeFilter(item.type || '');
    setYearFilter(item.year || '');
    setPage(1);
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDeleteRecent = async (item) => {
    if (user && item._id) {
      try {
        await historyApi.remove(item._id);
        setRecentSearches((prev) => prev.filter((i) => i._id !== item._id));
      } catch {
        // Ignore
      }
    } else {
      const next = recentSearches.filter((i) => i.query !== item.query);
      writeLocalHistory(next);
      setRecentSearches(next);
    }
  };

  const handleClearRecent = async () => {
    if (user) {
      try {
        await historyApi.clear();
      } catch {
        // Ignore
      }
    } else {
      writeLocalHistory([]);
    }
    setRecentSearches([]);
  };

  const handleToggleWatchlist = async (movie) => {
    if (!user) {
      setAuthModal({ open: true, mode: 'login' });
      onToast('Sign in to save movies to your watchlist.', 'info');
      return;
    }

    const existing = watchlistMap.get(movie.imdbID);
    try {
      if (existing) {
        await removeFromWatchlist(movie.imdbID, movie.Title);
      } else {
        await addToWatchlist(movie);
      }
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  const displayedMovies = isSearchMode ? searchResults : trending;
  const gridLoading = isSearchMode ? searching : trendingLoading;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
      />

      <main className="flex-1">
        {activeTab === 'explore' && (
          <>
            <HeroSearch
              query={query}
              onQueryChange={(val) => {
                setQuery(val);
                setPage(1);
              }}
              typeFilter={typeFilter}
              onTypeChange={(val) => {
                setTypeFilter(val);
                setPage(1);
              }}
              yearFilter={yearFilter}
              onYearChange={(val) => {
                setYearFilter(val);
                setPage(1);
              }}
              onSubmitSearch={handleExplicitSearch}
              onClearSearch={handleClearSearch}
              recentSearches={recentSearches}
              onSelectRecent={handleSelectRecent}
              onDeleteRecent={handleDeleteRecent}
              onClearRecent={handleClearRecent}
            />

            {/* Infinite Trending Carousel */}
            <TrendingCarousel
              movies={trending}
              loading={trendingLoading}
              onSelectMovie={setSelectedImdbID}
            />

            {/* Main Catalog / Search Results Grid */}
            <section
              ref={resultsRef}
              aria-labelledby="catalog-heading"
              className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="catalog-heading" className="text-xl font-extrabold text-white sm:text-2xl">
                    {isSearchMode ? `Results for "${query.trim()}"` : 'Popular Catalog'}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    {isSearchMode
                      ? totalResults > 0
                        ? `Showing page ${page} of ${totalPages} (${totalResults.toLocaleString()} titles found)`
                        : 'Try adjusting your title, type, or release year filter'
                      : 'Curated hits fetched in parallel and cached by the Express backend'}
                  </p>
                </div>

                {isSearchMode && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white"
                  >
                    Back to Popular
                  </button>
                )}
              </div>

              {gridLoading ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {Array.from({ length: 10 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="aspect-[2/3] animate-pulse rounded-2xl bg-zinc-900"
                    />
                  ))}
                </div>
              ) : displayedMovies.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-14 text-center">
                  <SearchX className="mx-auto h-10 w-10 text-zinc-600" aria-hidden="true" />
                  <p className="mt-3 text-base font-semibold text-zinc-200">
                    {searchError || 'No movies found'}
                  </p>
                  <p className="mt-1 text-sm text-zinc-500">
                    Double-check spelling or try a broader search term.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {displayedMovies.map((movie) => (
                      <MovieCard
                        key={movie.imdbID}
                        movie={movie}
                        watchlistItem={watchlistMap.get(movie.imdbID)}
                        onSelect={setSelectedImdbID}
                        onToggleWatchlist={handleToggleWatchlist}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {isSearchMode && totalPages > 1 && (
                    <nav
                      aria-label="Search results pagination"
                      className="mt-10 flex items-center justify-center gap-3"
                    >
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => {
                          setPage((p) => Math.max(1, p - 1));
                          resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        Previous
                      </button>

                      <span className="text-xs font-medium text-zinc-400">
                        Page <strong className="text-white">{page}</strong> of{' '}
                        <strong className="text-white">{totalPages}</strong>
                      </span>

                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => {
                          setPage((p) => Math.min(totalPages, p + 1));
                          resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </nav>
                  )}
                </>
              )}
            </section>
          </>
        )}

        {activeTab === 'watch' && (
          <FreeMoviesView
            onSelectMovie={setSelectedImdbID}
            onToggleWatchlist={handleToggleWatchlist}
            onToast={onToast}
          />
        )}

        {activeTab === 'watchlist' && (
          <WatchlistView
            onSelectMovie={setSelectedImdbID}
            onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
            onExplore={() => setActiveTab('explore')}
            onToast={onToast}
          />
        )}

        {activeTab === 'reviews' && (
          <MyReviewsView
            onSelectMovie={setSelectedImdbID}
            onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
            onToast={onToast}
            refreshKey={reviewRefreshKey}
          />
        )}
      </main>

      <footer className="border-t border-white/10 bg-zinc-950/80 py-6 text-center text-xs text-zinc-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-300">
            <Film className="h-4 w-4 text-[#e50914]" aria-hidden="true" />
            MovieHub MERN
          </span>
          <p>
            Built with MongoDB, Express, React &amp; Node.js • Powered by OMDb API
          </p>
        </div>
      </footer>

      <MovieModal
        imdbID={selectedImdbID}
        onClose={() => setSelectedImdbID(null)}
        onRequireAuth={(mode) => setAuthModal({ open: true, mode })}
        onToast={onToast}
        onReviewChanged={() => setReviewRefreshKey((k) => k + 1)}
      />

      <AuthModal
        open={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

export default function App() {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <AuthProvider onToast={addToast}>
      <MovieHubShell onToast={addToast} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AuthProvider>
  );
}
