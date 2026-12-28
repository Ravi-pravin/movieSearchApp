const API_BASE = '/api';

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

export const authApi = {
  getMe: () => request('/auth/me'),
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

export const moviesApi = {
  getTrending: (signal) => request('/movies/trending', { signal }),
  getFree: (signal) => request('/movies/free', { signal }),
  search: ({ q, page = 1, type = '', year = '' }, signal) => {
    const params = new URLSearchParams({ q, page: String(page) });
    if (type) params.set('type', type);
    if (year) params.set('year', year);
    return request(`/movies/search?${params.toString()}`, { signal });
  },
  getById: (imdbID, signal) => request(`/movies/${encodeURIComponent(imdbID)}`, { signal }),
};

export const watchlistApi = {
  getAll: (status = '') => {
    const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/watchlist${query}`);
  },
  add: (movie) => request('/watchlist', { method: 'POST', body: movie }),
  update: (imdbID, payload) =>
    request(`/watchlist/${encodeURIComponent(imdbID)}`, { method: 'PATCH', body: payload }),
  remove: (imdbID) =>
    request(`/watchlist/${encodeURIComponent(imdbID)}`, { method: 'DELETE' }),
};

export const reviewsApi = {
  getForMovie: (imdbID, signal) =>
    request(`/reviews/movie/${encodeURIComponent(imdbID)}`, { signal }),
  getMine: () => request('/reviews/mine'),
  upsert: (imdbID, payload) =>
    request(`/reviews/movie/${encodeURIComponent(imdbID)}`, { method: 'POST', body: payload }),
  remove: (id) => request(`/reviews/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export const historyApi = {
  getAll: () => request('/history'),
  record: (payload) => request('/history', { method: 'POST', body: payload }),
  remove: (id) => request(`/history/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  clear: () => request('/history', { method: 'DELETE' }),
};
