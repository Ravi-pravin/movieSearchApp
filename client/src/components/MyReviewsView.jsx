import { useEffect, useState } from 'react';
import { MessageSquareText, Star, Trash2, LogIn, Loader2 } from 'lucide-react';
import { reviewsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getPosterUrl, POSTER_FALLBACK } from '../utils/poster';

export function MyReviewsView({ onSelectMovie, onOpenAuth, onToast, refreshKey }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setReviews([]);
      return;
    }

    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await reviewsApi.getMine();
        if (active) setReviews(data.reviews || []);
      } catch (err) {
        if (active) onToast(err.message, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user, refreshKey, onToast]);

  const handleDelete = async (id) => {
    try {
      await reviewsApi.remove(id);
      setReviews((prev) => prev.filter((r) => r._id !== id));
      onToast('Review deleted.', 'info');
    } catch (err) {
      onToast(err.message, 'error');
    }
  };

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[#e50914]">
          <MessageSquareText className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-white">Your Movie Reviews</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Sign in to rate films, share opinions, and manage all your published reviews in one place.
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

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">My Reviews</h1>
        <p className="mt-1 text-sm text-zinc-400">
          All community ratings and reviews you have published ({reviews.length}).
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-[#e50914]" aria-hidden="true" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-12 text-center">
          <MessageSquareText className="mx-auto h-10 w-10 text-zinc-600" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-zinc-200">No reviews written yet</p>
          <p className="mt-1 text-sm text-zinc-500">
            Click any movie card to rate it and publish your first review.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {reviews.map((rev) => (
            <article
              key={rev._id}
              className="flex gap-4 rounded-2xl border border-white/10 bg-zinc-900/60 p-4"
            >
              <button
                type="button"
                onClick={() => onSelectMovie(rev.imdbID)}
                className="h-28 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-950"
              >
                <img
                  src={getPosterUrl(rev.moviePoster)}
                  alt={rev.movieTitle}
                  width={80}
                  height={112}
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
                    <div>
                      <h2 className="text-base font-bold text-white">
                        <button
                          type="button"
                          onClick={() => onSelectMovie(rev.imdbID)}
                          className="text-left hover:text-[#e50914]"
                        >
                          {rev.movieTitle}
                        </button>
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Updated{' '}
                        {new Date(rev.updatedAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                        <Star className="h-3.5 w-3.5 fill-amber-400" aria-hidden="true" />
                        {rev.rating}/5
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(rev._id)}
                        aria-label={`Delete review for ${rev.movieTitle}`}
                        className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-500/15 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{rev.comment}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
