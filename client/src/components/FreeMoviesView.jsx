import { useEffect, useState } from 'react';
import {
  Play,
  Bookmark,
  BookmarkCheck,
  Info,
  Clock,
  Star,
  Loader2,
  MonitorPlay,
  Tv,
} from 'lucide-react';
import { moviesApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getPosterUrl, POSTER_FALLBACK } from '../utils/poster';

export function FreeMoviesView({ onSelectMovie, onToggleWatchlist, onToast }) {
  const { watchlistMap } = useAuth();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMovie, setActiveMovie] = useState(null);
  const [useEmbed, setUseEmbed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const data = await moviesApi.getFree(controller.signal);
        const list = data.movies || [];
        setMovies(list);
        if (list.length > 0) {
          setActiveMovie((prev) => prev || list[0]);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          onToast('Unable to load free movies right now.', 'error');
        }
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [onToast]);

  const handleChooseMovie = (movie) => {
    setActiveMovie(movie);
    setUseEmbed(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeWatchlistItem = activeMovie ? watchlistMap.get(activeMovie.imdbID) : null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-300">
            <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
            100% Free &amp; Legal Full-Length Films
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Watch Free Classics
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Stream full-length public-domain cinema hosted by the Internet Archive right inside MovieHub.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20 text-zinc-400">
          <Loader2 className="h-8 w-8 animate-spin text-[#e50914]" aria-hidden="true" />
          <p className="text-sm">Loading free cinema theater...</p>
        </div>
      ) : (
        <>
          {/* Featured Cinema Theater Player */}
          {activeMovie && (
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl">
              <div className="relative aspect-video w-full bg-black">
                {useEmbed ? (
                  <iframe
                    key={`embed-${activeMovie.imdbID}`}
                    src={activeMovie.embedUrl}
                    title={`Watch ${activeMovie.Title}`}
                    allow="fullscreen; autoplay"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <video
                    key={`video-${activeMovie.imdbID}`}
                    src={activeMovie.streamUrl}
                    poster={getPosterUrl(activeMovie.Poster)}
                    controls
                    playsInline
                    preload="metadata"
                    onError={() => setUseEmbed(true)}
                    className="h-full w-full bg-black"
                  >
                    Your browser does not support HTML5 video playback.
                  </video>
                )}
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="rounded bg-[#e50914]/20 px-2 py-0.5 font-semibold text-red-300">
                      Now Playing
                    </span>
                    <span>{activeMovie.Year}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeMovie.Runtime}
                    </span>
                    <span>•</span>
                    <span>{activeMovie.Genre}</span>
                  </div>

                  <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
                    {activeMovie.Title}
                  </h2>
                  <p className="mt-1.5 max-w-3xl text-sm text-zinc-300">{activeMovie.Plot}</p>
                  <p className="mt-2 text-xs text-zinc-500">
                    Director: {activeMovie.Director} • {activeMovie.license}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setUseEmbed((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
                  >
                    <Tv className="h-3.5 w-3.5" aria-hidden="true" />
                    {useEmbed ? 'Direct Player' : 'Backup Player'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleWatchlist(activeMovie)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      activeWatchlistItem
                        ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                        : 'border border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                    }`}
                  >
                    {activeWatchlistItem ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        Watchlist
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectMovie(activeMovie.imdbID)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#e50914] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#f6121d]"
                  >
                    <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    Reviews &amp; Details
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Selectable Free Films Grid */}
          <div className="mt-10">
            <h3 className="mb-4 text-lg font-bold text-white">
              Full-Length Free Library ({movies.length})
            </h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {movies.map((movie) => {
                const isSelected = activeMovie?.imdbID === movie.imdbID;
                return (
                  <article
                    key={movie.imdbID}
                    className={`group overflow-hidden rounded-2xl border transition ${
                      isSelected
                        ? 'border-[#e50914] bg-zinc-900 shadow-lg shadow-[#e50914]/20'
                        : 'border-white/10 bg-zinc-900/60 hover:-translate-y-1 hover:border-white/25'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleChooseMovie(movie)}
                      className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950 text-left focus-visible:ring-2 focus-visible:ring-[#e50914] focus-visible:outline-none"
                    >
                      <img
                        src={getPosterUrl(movie.Poster)}
                        alt={movie.Title}
                        width={300}
                        height={450}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = POSTER_FALLBACK;
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e50914] text-white shadow-xl">
                          <Play className="ml-0.5 h-5 w-5 fill-white" aria-hidden="true" />
                        </span>
                      </div>
                      <span className="absolute top-2.5 left-2.5 rounded-md bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        Full Movie
                      </span>
                      {movie.communityRating?.reviewCount > 0 && (
                        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-amber-400">
                          <Star className="h-3 w-3 fill-amber-400" aria-hidden="true" />
                          {movie.communityRating.avgRating}
                        </span>
                      )}
                    </button>

                    <div className="p-3.5">
                      <h4 className="line-clamp-1 text-sm font-bold text-white">{movie.Title}</h4>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {movie.Year} • {movie.Runtime}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleChooseMovie(movie)}
                        className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-[#e50914] text-white'
                            : 'bg-white/10 text-zinc-100 hover:bg-[#e50914] hover:text-white'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        {isSelected ? 'Playing Now' : 'Play Free'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
