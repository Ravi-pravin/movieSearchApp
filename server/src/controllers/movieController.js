import {
  fetchTrendingMovies,
  searchOmdbMovies,
  fetchMovieDetails,
} from '../services/omdbService.js';
import {
  FREE_MOVIES,
  fetchMovieTrailer,
  getFreeStreamByImdbId,
} from '../services/videoService.js';
import { Review } from '../models/Review.js';
import { WatchlistItem } from '../models/WatchlistItem.js';

async function attachCommunityRatings(movies) {
  if (!movies.length) return movies;
  const ids = movies.map((m) => m.imdbID);

  const stats = await Review.aggregate([
    { $match: { imdbID: { $in: ids } } },
    {
      $group: {
        _id: '$imdbID',
        avgRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const statsMap = new Map(
    stats.map((s) => [
      s._id,
      { avgRating: Number(s.avgRating.toFixed(1)), reviewCount: s.reviewCount },
    ])
  );

  return movies.map((m) => ({
    ...m,
    communityRating: statsMap.get(m.imdbID) || { avgRating: null, reviewCount: 0 },
  }));
}

export async function getTrending(_req, res, next) {
  try {
    const movies = await fetchTrendingMovies();
    const enriched = await attachCommunityRatings(movies);
    res.json({ movies: enriched });
  } catch (err) {
    next(err);
  }
}

export async function searchMovies(req, res, next) {
  try {
    const { q = '', page = '1', type = '', year = '' } = req.query;
    const trimmed = String(q).trim();

    if (!trimmed) {
      return res.status(400).json({ message: 'Please enter a movie title to search.' });
    }

    const parsedPage = Math.max(1, Number.parseInt(String(page), 10) || 1);
    const result = await searchOmdbMovies({
      query: trimmed,
      page: parsedPage,
      type: String(type),
      year: String(year),
    });

    const enriched = await attachCommunityRatings(result.movies);

    res.json({
      ...result,
      movies: enriched,
    });
  } catch (err) {
    next(err);
  }
}

export async function getFreeMovies(_req, res, next) {
  try {
    const enriched = await attachCommunityRatings(FREE_MOVIES);
    res.json({ movies: enriched });
  } catch (err) {
    next(err);
  }
}

export async function getMovieTrailer(req, res, next) {
  try {
    const { imdbID } = req.params;
    const { title = '', year = '' } = req.query;
    if (!/^tt\d+$/.test(imdbID)) {
      return res.status(400).json({ message: 'Invalid IMDb ID format.' });
    }
    const trailer = await fetchMovieTrailer(imdbID, String(title), String(year));
    res.json({ trailer });
  } catch (err) {
    next(err);
  }
}

export async function getMovieById(req, res, next) {
  try {
    const { imdbID } = req.params;
    if (!/^tt\d+$/.test(imdbID)) {
      return res.status(400).json({ message: 'Invalid IMDb ID format.' });
    }

    const [movie, statsResult, watchlistItem] = await Promise.all([
      fetchMovieDetails(imdbID),
      Review.aggregate([
        { $match: { imdbID } },
        {
          $group: {
            _id: '$imdbID',
            avgRating: { $avg: '$rating' },
            reviewCount: { $sum: 1 },
          },
        },
      ]),
      req.user
        ? WatchlistItem.findOne({ user: req.user._id, imdbID })
        : Promise.resolve(null),
    ]);

    const [trailer] = await Promise.all([
      fetchMovieTrailer(imdbID, movie.Title, movie.Year),
    ]);

    const freeStream = getFreeStreamByImdbId(imdbID);

    const stats = statsResult[0]
      ? { avgRating: Number(statsResult[0].avgRating.toFixed(1)), reviewCount: statsResult[0].reviewCount }
      : { avgRating: null, reviewCount: 0 };

    res.json({
      movie,
      communityRating: stats,
      watchlistItem,
      trailer,
      freeStream,
    });
  } catch (err) {
    next(err);
  }
}
