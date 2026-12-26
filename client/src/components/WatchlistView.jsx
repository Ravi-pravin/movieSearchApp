import { useState } from 'react';
import { Bookmark, Trash2, StickyNote, Film, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPosterUrl, POSTER_FALLBACK } from '../utils/poster';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'plan_to_watch', label: 'Plan to Watch' },
  { id: 'watching', label: 'Watching' },
  { id: 'watched', label: 'Watched' },
];

export function WatchlistView({ onSelectMovie, onOpenAuth, onExplore, onToast }) {
  const { user, watchlist, watchlistCounts, updateWatchlistItem, removeFromWatchlist } = useAuth();
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[#e50914]">
          <Bookmark className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-white">Your Personal Watchlist</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Sign in to save movies to MongoDB, track what you&apos;re watching, and keep personal
          notes across sessions.
        </p>
        <button
          type="button"
          onClick={() => onOpenAuth('login')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#e50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#f6121d]"
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          Sign In / Create Account
        </button>
      </section>
    );
  }

  const filtered =
    statusFilter === 'all'
      ? watchlist
      : watchlist.filter((item) => item.status === statusFilter);

  const handleSaveNote = async (imdbID) => {
    try {
      await updateWatchlistItem(imdbID, { notes: noteDraft });
      setEditingNoteId(null);
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">My Watchlist</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track movies and series stored in your MongoDB account.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter watchlist by status">
          {FILTERS.map((f) => {
            const active = statusFilter === f.id;
            const count = watchlistCounts[f.id] ?? 0;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(f.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#e50914] bg-[#e50914] text-white'
                    : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-black/25 text-white' : 'bg-white/10 text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-12 text-center">
          <Film className="mx-auto h-10 w-10 text-zinc-600" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-zinc-200">
            {statusFilter === 'all'
              ? 'Your watchlist is empty'
              : `No movies marked as "${FILTERS.find((f) => f.id === statusFilter)?.label}"`}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Browse trending movies or search the catalog to bookmark titles here.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="mt-5 rounded-xl bg-[#e50914] px-4 py-2 text-xs font-semibold text-white hover:bg-[#f6121d]"
          >
            Explore Movies
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const isEditing = editingNoteId === item.imdbID;
            return (
              <article
                key={item._id}
                className="flex gap-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-4 transition hover:border-white/20"
              >
                <button
                  type="button"
                  onClick={() => onSelectMovie(item.imdbID)}
                  className="h-36 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-950 focus-visible:ring-2 focus-visible:ring-[#e50914]"
                >
                  <img
                    src={getPosterUrl(item.poster)}
                    alt={item.title}
                    width={96}
                    height={144}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = POSTER_FALLBACK;
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="line-clamp-1 text-base font-bold text-white">
                        <button
                          type="button"
                          onClick={() => onSelectMovie(item.imdbID)}
                          className="text-left hover:text-[#e50914]"
                        >
                          {item.title}
                        </button>
                      </h2>
                      <button
                        type="button"
                        onClick={() => removeFromWatchlist(item.imdbID, item.title)}
                        aria-label={`Remove ${item.title} from watchlist`}
                        className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-red-500/15 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-400">
                      {item.year} • <span className="capitalize">{item.type}</span>
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <label htmlFor={`status-${item.imdbID}`} className="visually-hidden">
                        Status for {item.title}
                      </label>
                      <select
                        id={`status-${item.imdbID}`}
                        value={item.status}
                        onChange={(e) => updateWatchlistItem(item.imdbID, { status: e.target.value })}
                        className="rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1 text-xs font-medium text-zinc-200 outline-none focus:border-[#e50914]"
                      >
                        <option value="plan_to_watch">Plan to Watch</option>
                        <option value="watching">Watching</option>
                        <option value="watched">Watched</option>
                      </select>

                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(item.imdbID);
                            setNoteDraft(item.notes || '');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10"
                        >
                          <StickyNote className="h-3 w-3" aria-hidden="true" />
                          {item.notes ? 'Edit Note' : 'Add Note'}
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        maxLength={500}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Write a personal note..."
                        className="flex-1 rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1 text-xs text-white outline-none focus:border-[#e50914]"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveNote(item.imdbID)}
                        className="rounded-lg bg-[#e50914] px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNoteId(null)}
                        className="rounded-lg border border-white/10 px-2 py-1 text-xs text-zinc-400"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : item.notes ? (
                    <p className="mt-2.5 line-clamp-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-300">
                      {item.notes}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
