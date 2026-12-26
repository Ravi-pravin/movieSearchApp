import { useState } from 'react';
import { Flame, Pause, Play, Star } from 'lucide-react';
import { getPosterUrl, POSTER_FALLBACK } from '../utils/poster';

export function TrendingCarousel({ movies, loading, onSelectMovie }) {
  const [paused, setPaused] = useState(false);

  if (!loading && movies.length === 0) return null;

  // Duplicate list for seamless infinite loop
  const slides = movies.length > 0 ? [...movies, ...movies] : [];

  return (
    <section aria-labelledby="trending-heading" className="border-b border-white/10 py-10">
      <div className="mx-auto mb-5 flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e50914]/15 text-[#e50914]">
            <Flame className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 id="trending-heading" className="text-lg font-bold text-white sm:text-xl">
              Trending Now
            </h2>
            <p className="text-xs text-zinc-400">Hover or focus any poster to pause the reel</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white"
        >
          {paused ? (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Resume
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              Pause
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="mx-auto flex max-w-7xl gap-4 overflow-hidden px-4 sm:px-6 lg:px-8">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 w-48 shrink-0 animate-pulse rounded-xl bg-zinc-900"
            />
          ))}
        </div>
      ) : (
        <div className="carousel-viewport relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#09090d] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#09090d] to-transparent"
          />

          <div className={`carousel-track gap-4 px-4 ${paused ? 'is-paused' : ''}`}>
            {slides.map((movie, idx) => {
              const isDuplicate = idx >= movies.length;
              const isOffscreenSlide = idx >= 6;
              return (
                <button
                  key={`${movie.imdbID}-${idx}`}
                  type="button"
                  tabIndex={isDuplicate ? -1 : 0}
                  aria-hidden={isDuplicate ? 'true' : undefined}
                  onClick={() => onSelectMovie(movie.imdbID)}
                  className="group relative w-44 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 text-left transition duration-300 hover:-translate-y-1 hover:border-[#e50914]/60 focus-visible:ring-2 focus-visible:ring-[#e50914] focus-visible:outline-none sm:w-48"
                >
                  <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
                    <img
                      src={getPosterUrl(movie.Poster)}
                      alt={movie.Title}
                      width={300}
                      height={450}
                      loading={isOffscreenSlide ? 'lazy' : undefined}
                      fetchPriority={isOffscreenSlide ? 'low' : undefined}
                      onError={(e) => {
                        e.currentTarget.src = POSTER_FALLBACK;
                      }}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3 pt-10">
                      <p className="line-clamp-1 text-sm font-semibold text-white">
                        {movie.Title}
                      </p>
                      <div className="mt-1 flex items-center justify-between text-xs text-zinc-400">
                        <span>{movie.Year}</span>
                        {movie.communityRating?.reviewCount > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
                            <Star className="h-3 w-3 fill-amber-400" aria-hidden="true" />
                            {movie.communityRating.avgRating}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
