const OMDB_BASE_URL = 'https://www.omdbapi.com/';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const MAX_CACHE_ENTRIES = 250;

const cache = new Map();

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCached(key, data) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

async function queryOmdb(params) {
  const apiKey = process.env.OMDB_API_KEY;
  if (!apiKey) {
    const err = new Error('OMDB_API_KEY is not configured on the server.');
    err.statusCode = 500;
    throw err;
  }

  const searchParams = new URLSearchParams({ ...params, apikey: apiKey });
  const cacheKey = searchParams.toString();

  const cached = getCached(cacheKey);
  if (cached) return { ...cached, _cached: true };

  const res = await fetch(`${OMDB_BASE_URL}?${searchParams.toString()}`, {
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    const err = new Error(`OMDb API responded with HTTP ${res.status}`);
    err.statusCode = 502;
    throw err;
  }

  const data = await res.json();
  if (data.Response === 'True') {
    setCached(cacheKey, data);
  }

  return data;
}

const TRENDING_KEYWORDS = ['Batman', 'Spider-Man', 'Avengers', 'Inception', 'Interstellar'];

export async function fetchTrendingMovies() {
  const cacheKey = 'trending:default';
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const responses = await Promise.all(
    TRENDING_KEYWORDS.map((keyword) =>
      queryOmdb({ s: keyword, type: 'movie' }).catch(() => ({ Response: 'False', Search: [] }))
    )
  );

  const seen = new Set();
  const movies = [];

  for (const data of responses) {
    if (data.Response !== 'True' || !Array.isArray(data.Search)) continue;
    for (const item of data.Search) {
      if (!seen.has(item.imdbID) && item.Poster && item.Poster !== 'N/A') {
        seen.add(item.imdbID);
        movies.push(item);
      }
    }
  }

  setCached(cacheKey, movies);
  return movies;
}

export async function searchOmdbMovies({ query, page = 1, type = '', year = '' }) {
  const params = { s: query.trim(), page: String(page) };
  if (type && ['movie', 'series', 'episode'].includes(type)) {
    params.type = type;
  }
  if (year && /^\d{4}$/.test(year.trim())) {
    params.y = year.trim();
  }

  const data = await queryOmdb(params);

  if (data.Response === 'False') {
    return {
      movies: [],
      totalResults: 0,
      page: Number(page),
      totalPages: 0,
      error: data.Error || 'No movies found',
    };
  }

  const totalResults = Number(data.totalResults) || 0;
  const totalPages = Math.ceil(totalResults / 10);

  return {
    movies: data.Search || [],
    totalResults,
    page: Number(page),
    totalPages,
  };
}

export async function fetchMovieDetails(imdbID) {
  const data = await queryOmdb({ i: imdbID.trim(), plot: 'full' });
  if (data.Response === 'False') {
    const err = new Error(data.Error || 'Movie not found');
    err.statusCode = 404;
    throw err;
  }
  return data;
}
