import { Bookmark, BookmarkCheck, Star } from 'lucide-react';
import { getPosterUrl, POSTER_FALLBACK } from '../utils/poster';

const STATUS_BADGE = {
  plan_to_watch: { label: 'Plan to Watch', cls: 'bg-sky-500/20 text-sky-300 border-sky-500/30' },
  watching: { label: 'Watching', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  watched: { label: 'Watched', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
};

export function MovieCard({ movie, watchlistItem, onSelect, onToggleWatchlist }) {
  const isSaved = Boolean(watchlistItem);
  const statusInfo = watchlistItem ? STATUS_BADGE[watchlistItem.status] : null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/70 transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:shadow-2xl hover:shadow-black/60">
      <button
        type="button"
        onClick={() => onSelect(movie.imdbID)}
        className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950 text-left focus-visible:ring-2 focus-visible:ring-[#e50914] focus-visible:outline-none"
      >
        <img
          src={getPosterUrl(movie.Poster)}
          alt={movie.Title}
          width={300}
          height={450}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = POSTER_FALLBACK;
          }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* Top badges */}
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {movie.Type && (
            <span className="rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-200 backdrop-blur-sm">
              {movie.Type}
            </span>
          )}
          {movie.communityRating?.reviewCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-amber-400 backdrop-blur-sm">
              <Star className="h-3 w-3 fill-amber-400" aria-hidden="true" />
              {movie.communityRating.avgRating}
            </span>
          )}
        </div>
      </button>

      {/* Quick Watchlist Toggle Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleWatchlist(movie);
        }}
        aria-label={
          isSaved
            ? `Remove ${movie.Title} from watchlist`
            : `Add ${movie.Title} to watchlist`
        }
        aria-pressed={isSaved}
        className={`absolute top-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
          isSaved
            ? 'border-[#e50914] bg-[#e50914] text-white shadow-lg shadow-[#e50914]/40'
            : 'border-white/20 bg-black/65 text-zinc-200 hover:border-white/40 hover:bg-black/85 hover:text-white'
        }`}
      >
        {isSaved ? (
          <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bookmark className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold text-white">
            <button
              type="button"
              onClick={() => onSelect(movie.imdbID)}
              className="text-left hover:text-[#e50914] focus-visible:underline focus-visible:outline-none"
            >
              {movie.Title}
            </button>
          </h3>
          <p className="mt-1 text-xs text-zinc-400">{movie.Year}</p>
        </div>

        {statusInfo && (
          <span
            className={`mt-2.5 inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusInfo.cls}`}
          >
            {statusInfo.label}
          </span>
        )}
      </div>
    </article>
  );
}
