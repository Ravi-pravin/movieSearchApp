import { useEffect, useRef, useState } from 'react';
import {
  X,
  Star,
  Bookmark,
  BookmarkCheck,
  Clock,
  Calendar,
  Award,
  Trash2,
  Loader2,
  Send,
  Play,
  ExternalLink,
  Tv,
} from 'lucide-react';
import { moviesApi, reviewsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getPosterUrl, POSTER_FALLBACK } from '../utils/poster';

export function MovieModal({ imdbID, onClose, onRequireAuth, onToast, onReviewChanged }) {
  const dialogRef = useRef(null);
  const { user, watchlistMap, addToWatchlist, updateWatchlistItem, removeFromWatchlist } = useAuth();

  const [movie, setMovie] = useState(null);
  const [trailer, setTrailer] = useState(null);
  const [freeStream, setFreeStream] = useState(null);
  const [playerMode, setPlayerMode] = useState(null); // null | 'trailer' | 'movie'
  const [useEmbedStream, setUseEmbedStream] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({ avgRating: null, reviewCount: 0 });
  const [myReviewId, setMyReviewId] = useState(null);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [noteInput, setNoteInput] = useState('');
  const [savingWatchlist, setSavingWatchlist] = useState(false);

  const watchlistItem = imdbID ? watchlistMap.get(imdbID) : null;

  // Open/close native <dialog> via showModal() + light-dismiss fallback for browsers lacking closedby
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (imdbID && !dialog.open) {
      dialog.showModal();
    } else if (!imdbID && dialog.open) {
      dialog.close();
    }

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      return () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }
  }, [imdbID]);

  // Sync note field when watchlist item changes
  useEffect(() => {
    setNoteInput(watchlistItem?.notes || '');
  }, [watchlistItem?.notes, imdbID]);

  // Fetch movie details & MongoDB reviews
  useEffect(() => {
    if (!imdbID) return;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');
      setPlayerMode(null);
      setUseEmbedStream(false);
      try {
        const [movieRes, reviewRes] = await Promise.all([
          moviesApi.getById(imdbID, controller.signal),
          reviewsApi.getForMovie(imdbID, controller.signal),
        ]);

        setMovie(movieRes.movie);
        setTrailer(movieRes.trailer || null);
        setFreeStream(movieRes.freeStream || null);
        setReviews(reviewRes.reviews || []);
        setStats(reviewRes.stats || { avgRating: null, reviewCount: 0 });

        if (reviewRes.userReview) {
          setMyReviewId(reviewRes.userReview._id);
          setRating(reviewRes.userReview.rating);
          setComment(reviewRes.userReview.comment);
        } else {
          setMyReviewId(null);
          setRating(5);
          setComment('');
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load movie details.');
        }
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [imdbID, user?._id]);

  const handleWatchlistToggle = async () => {
    if (!user) {
      onRequireAuth('login');
      return;
    }
    if (!movie) return;
    setSavingWatchlist(true);
    try {
      if (watchlistItem) {
        await removeFromWatchlist(movie.imdbID, movie.Title);
      } else {
        await addToWatchlist({
          imdbID: movie.imdbID,
          Title: movie.Title,
          Year: movie.Year,
          Poster: movie.Poster,
          Type: movie.Type,
          imdbRating: movie.imdbRating,
          status: 'plan_to_watch',
        });
      }
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSavingWatchlist(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!user || !movie) return;
    setSavingWatchlist(true);
    try {
      await updateWatchlistItem(movie.imdbID, { status: newStatus });
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSavingWatchlist(false);
    }
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!user || !movie || !watchlistItem) return;
    setSavingWatchlist(true);
    try {
      await updateWatchlistItem(movie.imdbID, { notes: noteInput });
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSavingWatchlist(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      onRequireAuth('login');
      return;
    }
    if (!movie) return;
    setSubmittingReview(true);
    try {
      await reviewsApi.upsert(movie.imdbID, {
        rating,
        comment,
        movieTitle: movie.Title,
        moviePoster: movie.Poster,
      });
      const updated = await reviewsApi.getForMovie(movie.imdbID);
      setReviews(updated.reviews || []);
      setStats(updated.stats || { avgRating: null, reviewCount: 0 });
      setMyReviewId(updated.userReview?._id || null);
      onToast(myReviewId ? 'Review updated!' : 'Review published!', 'success');
      onReviewChanged?.();
    } catch (err) {
      onToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await reviewsApi.remove(reviewId);
      const updated = await reviewsApi.getForMovie(movie.imdbID);
      setReviews(updated.reviews || []);
      setStats(updated.stats || { avgRating: null, reviewCount: 0 });
      setMyReviewId(null);
      setRating(5);
      setComment('');
      onToast('Review deleted.', 'info');
      onReviewChanged?.();
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  if (!imdbID) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="movie-modal-title"
      onClose={() => {
        setPlayerMode(null);
        onClose();
      }}
      {...{ closedby: 'any' }}
      className="w-full overflow-hidden rounded-2xl border border-white/15 bg-[#101017] text-zinc-100 shadow-2xl"
    >
      <div className="max-h-[90dvh] overflow-y-auto">
        {/* Sticky Top Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#101017]/95 px-5 py-3.5 backdrop-blur-md">
          <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            Movie Details &amp; Community Reviews
          </span>
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            aria-label="Close movie details"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-zinc-400">
              <Loader2 className="h-8 w-8 animate-spin text-[#e50914]" aria-hidden="true" />
              <p className="text-sm">Loading movie details...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-200">
              <p className="font-semibold">Couldn&apos;t load movie details</p>
              <p className="mt-1 text-sm text-red-300/80">{error}</p>
            </div>
          ) : movie ? (
            <>
              {/* Inline Video Player (Official Trailer or Full Free Movie) */}
              {playerMode && (
                <div className="mb-6 overflow-hidden rounded-xl border border-white/15 bg-black">
                  <div className="flex items-center justify-between border-b border-white/10 bg-zinc-950 px-4 py-2.5 text-xs">
                    <span className="font-semibold text-zinc-200">
                      {playerMode === 'movie'
                        ? `Full Movie (Free Public Domain) — ${movie.Title}`
                        : trailer?.title || `${movie.Title} — Official Trailer`}
                    </span>
                    <div className="flex items-center gap-2">
                      {playerMode === 'movie' && freeStream && (
                        <button
                          type="button"
                          onClick={() => setUseEmbedStream((prev) => !prev)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
                        >
                          <Tv className="h-3 w-3" aria-hidden="true" />
                          {useEmbedStream ? 'Direct MP4' : 'Backup Player'}
                        </button>
                      )}
                      {playerMode === 'trailer' && (trailer?.watchUrl || trailer?.searchUrl) && (
                        <a
                          href={trailer.watchUrl || trailer.searchUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
                        >
                          YouTube
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setPlayerMode(null)}
                        className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/20"
                      >
                        Close Player
                      </button>
                    </div>
                  </div>

                  <div className="aspect-video w-full bg-black">
                    {playerMode === 'movie' && freeStream ? (
                      useEmbedStream ? (
                        <iframe
                          src={freeStream.embedUrl}
                          title={`Watch ${movie.Title}`}
                          allow="fullscreen; autoplay"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      ) : (
                        <video
                          src={freeStream.streamUrl}
                          poster={getPosterUrl(movie.Poster)}
                          controls
                          autoPlay
                          playsInline
                          onError={() => setUseEmbedStream(true)}
                          className="h-full w-full bg-black"
                        />
                      )
                    ) : trailer?.embedUrl ? (
                      <iframe
                        src={trailer.embedUrl}
                        title={`${movie.Title} Official Trailer`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-zinc-400">
                        <p>Inline trailer preview unavailable for this title.</p>
                        {trailer?.searchUrl && (
                          <a
                            href={trailer.searchUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#e50914] px-4 py-2 text-xs font-semibold text-white hover:bg-[#f6121d]"
                          >
                            Search Trailer on YouTube
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Top Movie Overview */}
              <div className="grid gap-6 md:grid-cols-[220px_1fr]">
                <div className="mx-auto w-52 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-950 md:w-full">
                  <img
                    src={getPosterUrl(movie.Poster)}
                    alt={movie.Title}
                    width={300}
                    height={450}
                    onError={(e) => {
                      e.currentTarget.src = POSTER_FALLBACK;
                    }}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {movie.Rated && movie.Rated !== 'N/A' && (
                      <span className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-medium text-zinc-300">
                        {movie.Rated}
                      </span>
                    )}
                    {movie.Type && (
                      <span className="rounded bg-[#e50914]/20 px-2 py-0.5 text-xs font-semibold uppercase text-red-300">
                        {movie.Type}
                      </span>
                    )}
                  </div>

                  <h1
                    id="movie-modal-title"
                    className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                  >
                    {movie.Title}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                    {movie.Year && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {movie.Year}
                      </span>
                    )}
                    {movie.Runtime && movie.Runtime !== 'N/A' && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {movie.Runtime}
                      </span>
                    )}
                    {movie.imdbRating && movie.imdbRating !== 'N/A' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true" />
                        IMDb {movie.imdbRating}/10
                      </span>
                    )}
                    {stats.reviewCount > 0 && (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                        <Star className="h-3.5 w-3.5 fill-emerald-400" aria-hidden="true" />
                        Community {stats.avgRating}/5 ({stats.reviewCount})
                      </span>
                    )}
                  </div>

                  {/* Genre pills */}
                  {movie.Genre && movie.Genre !== 'N/A' && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {movie.Genre.split(',').map((g) => (
                        <span
                          key={g.trim()}
                          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-zinc-300"
                        >
                          {g.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Plot */}
                  {movie.Plot && movie.Plot !== 'N/A' && (
                    <p className="mt-4 text-sm leading-relaxed text-zinc-300">{movie.Plot}</p>
                  )}

                  {/* Metadata */}
                  <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                    {movie.Director && movie.Director !== 'N/A' && (
                      <div>
                        <dt className="font-semibold text-zinc-400">Director</dt>
                        <dd className="text-zinc-200">{movie.Director}</dd>
                      </div>
                    )}
                    {movie.Actors && movie.Actors !== 'N/A' && (
                      <div>
                        <dt className="font-semibold text-zinc-400">Cast</dt>
                        <dd className="text-zinc-200">{movie.Actors}</dd>
                      </div>
                    )}
                    {movie.Awards && movie.Awards !== 'N/A' && (
                      <div className="sm:col-span-2">
                        <dt className="inline-flex items-center gap-1 font-semibold text-zinc-400">
                          <Award className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                          Awards
                        </dt>
                        <dd className="text-zinc-200">{movie.Awards}</dd>
                      </div>
                    )}
                  </dl>

                  {/* Playback & Watchlist Controls */}
                  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {freeStream && (
                        <button
                          type="button"
                          onClick={() =>
                            setPlayerMode((prev) => (prev === 'movie' ? null : 'movie'))
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500"
                        >
                          <Play className="h-4 w-4 fill-white" aria-hidden="true" />
                          {playerMode === 'movie' ? 'Hide Movie' : 'Watch Full Movie Free'}
                        </button>
                      )}

                      {trailer?.embedUrl ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPlayerMode((prev) => (prev === 'trailer' ? null : 'trailer'))
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-[#e50914] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-[#e50914]/25 transition hover:bg-[#f6121d]"
                        >
                          <Play className="h-4 w-4 fill-white" aria-hidden="true" />
                          {playerMode === 'trailer' ? 'Hide Trailer' : 'Play Official Trailer'}
                        </button>
                      ) : trailer?.searchUrl ? (
                        <a
                          href={trailer.searchUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-[#e50914] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#f6121d]"
                        >
                          <Play className="h-4 w-4 fill-white" aria-hidden="true" />
                          Find Trailer on YouTube
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}

                      <button
                        type="button"
                        disabled={savingWatchlist}
                        onClick={handleWatchlistToggle}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                          watchlistItem
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-red-500/15 hover:text-red-200 hover:border-red-500/40'
                            : 'border border-white/15 bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {watchlistItem ? (
                          <>
                            <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                            In Watchlist (Remove)
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-4 w-4" aria-hidden="true" />
                            Add to Watchlist
                          </>
                        )}
                      </button>

                      {watchlistItem && (
                        <>
                          <label htmlFor="modal-watchlist-status" className="visually-hidden">
                            Watchlist status
                          </label>
                          <select
                            id="modal-watchlist-status"
                            value={watchlistItem.status}
                            disabled={savingWatchlist}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            className="rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-100 outline-none focus:border-[#e50914]"
                          >
                            <option value="plan_to_watch">Plan to Watch</option>
                            <option value="watching">Watching</option>
                            <option value="watched">Watched</option>
                          </select>
                        </>
                      )}
                    </div>

                    {watchlistItem && (
                      <form onSubmit={handleSaveNote} className="mt-3 flex gap-2">
                        <label htmlFor="modal-watchlist-note" className="visually-hidden">
                          Personal watchlist note
                        </label>
                        <input
                          id="modal-watchlist-note"
                          type="text"
                          maxLength={500}
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                          placeholder="Add a personal note (e.g. Watch with friends this weekend)..."
                          className="flex-1 rounded-lg border border-white/10 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#e50914]"
                        />
                        <button
                          type="submit"
                          disabled={savingWatchlist}
                          className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
                        >
                          Save Note
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>

              {/* Community Reviews Section */}
              <section className="mt-8 border-t border-white/10 pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white">
                    Community Reviews ({stats.reviewCount})
                  </h2>
                  {stats.avgRating && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true" />
                      {stats.avgRating} / 5 avg
                    </span>
                  )}
                </div>

                {/* Write / Edit Review Form */}
                {user ? (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-300">
                        {myReviewId ? 'Update your review' : 'Write a review'}
                      </span>
                      <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = (hoverRating || rating) >= star;
                          return (
                            <button
                              key={star}
                              type="button"
                              role="radio"
                              aria-checked={rating === star}
                              aria-label={`${star} star${star > 1 ? 's' : ''}`}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setRating(star)}
                              className="p-0.5 transition hover:scale-110"
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  active ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <label htmlFor="review-comment" className="visually-hidden">
                      Your review
                    </label>
                    <textarea
                      id="review-comment"
                      required
                      minLength={3}
                      maxLength={1000}
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your thoughts about the story, acting, or cinematography..."
                      className="mt-3 w-full rounded-lg border border-white/10 bg-zinc-950 p-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#e50914]"
                    />

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-zinc-500">{comment.length}/1000</span>
                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#e50914] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#f6121d] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        {submittingReview
                          ? 'Saving...'
                          : myReviewId
                            ? 'Update Review'
                            : 'Post Review'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-sm text-zinc-300">
                      Sign in to rate this movie and share a review with the community.
                    </p>
                    <button
                      type="button"
                      onClick={() => onRequireAuth('login')}
                      className="rounded-lg bg-[#e50914] px-4 py-2 text-xs font-semibold text-white hover:bg-[#f6121d]"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                {/* Reviews List */}
                <div className="mt-4 space-y-3">
                  {reviews.length === 0 ? (
                    <p className="py-4 text-center text-sm text-zinc-500">
                      No reviews yet. Be the first to review {movie.Title}!
                    </p>
                  ) : (
                    reviews.map((rev) => {
                      const isOwner = user && String(rev.user?._id) === String(user._id);
                      return (
                        <article
                          key={rev._id}
                          className="rounded-xl border border-white/10 bg-zinc-950/70 p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white uppercase"
                                style={{ backgroundColor: rev.user?.avatarColor || '#e50914' }}
                                aria-hidden="true"
                              >
                                {(rev.user?.name || 'U').slice(0, 1)}
                              </span>
                              <div>
                                <p className="text-sm font-semibold text-white">
                                  {rev.user?.name || 'Anonymous'}
                                  {isOwner && (
                                    <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                                      You
                                    </span>
                                  )}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  {new Date(rev.updatedAt).toLocaleDateString(undefined, {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
                                <Star className="h-3 w-3 fill-amber-400" aria-hidden="true" />
                                {rev.rating}/5
                              </span>
                              {isOwner && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteReview(rev._id)}
                                  aria-label="Delete your review"
                                  className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-500/15 hover:text-red-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                            {rev.comment}
                          </p>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            </>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
