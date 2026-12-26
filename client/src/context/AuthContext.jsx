import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authApi, watchlistApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children, onToast }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [watchlist, setWatchlist] = useState([]);
  const [watchlistCounts, setWatchlistCounts] = useState({
    all: 0,
    plan_to_watch: 0,
    watching: 0,
    watched: 0,
  });

  const refreshWatchlist = useCallback(async () => {
    try {
      const data = await watchlistApi.getAll();
      setWatchlist(data.items || []);
      setWatchlistCounts(
        data.counts || { all: 0, plan_to_watch: 0, watching: 0, watched: 0 }
      );
    } catch {
      setWatchlist([]);
      setWatchlistCounts({ all: 0, plan_to_watch: 0, watching: 0, watched: 0 });
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initAuth() {
      try {
        const data = await authApi.getMe();
        if (active) {
          setUser(data.user);
          await refreshWatchlist();
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    }
    initAuth();
    return () => {
      active = false;
    };
  }, [refreshWatchlist]);

  const login = useCallback(
    async (credentials) => {
      const data = await authApi.login(credentials);
      setUser(data.user);
      await refreshWatchlist();
      onToast?.(`Welcome back, ${data.user.name}!`, 'success');
      return data.user;
    },
    [refreshWatchlist, onToast]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authApi.register(payload);
      setUser(data.user);
      await refreshWatchlist();
      onToast?.(`Account created! Welcome, ${data.user.name}.`, 'success');
      return data.user;
    },
    [refreshWatchlist, onToast]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setWatchlist([]);
      setWatchlistCounts({ all: 0, plan_to_watch: 0, watching: 0, watched: 0 });
      onToast?.('You have signed out.', 'info');
    }
  }, [onToast]);

  const addToWatchlist = useCallback(
    async (movie) => {
      const data = await watchlistApi.add({
        imdbID: movie.imdbID,
        title: movie.Title || movie.title,
        year: movie.Year || movie.year || '',
        poster: movie.Poster || movie.poster || 'N/A',
        type: movie.Type || movie.type || 'movie',
        imdbRating: movie.imdbRating || '',
        status: movie.status || 'plan_to_watch',
        notes: movie.notes ?? '',
      });
      await refreshWatchlist();
      onToast?.(`Added "${data.item.title}" to your watchlist.`, 'success');
      return data.item;
    },
    [refreshWatchlist, onToast]
  );

  const updateWatchlistItem = useCallback(
    async (imdbID, updates) => {
      const data = await watchlistApi.update(imdbID, updates);
      await refreshWatchlist();
      onToast?.('Watchlist updated.', 'success');
      return data.item;
    },
    [refreshWatchlist, onToast]
  );

  const removeFromWatchlist = useCallback(
    async (imdbID, title) => {
      await watchlistApi.remove(imdbID);
      await refreshWatchlist();
      onToast?.(title ? `Removed "${title}" from watchlist.` : 'Removed from watchlist.', 'info');
    },
    [refreshWatchlist, onToast]
  );

  const watchlistMap = useMemo(() => {
    const map = new Map();
    for (const item of watchlist) {
      map.set(item.imdbID, item);
    }
    return map;
  }, [watchlist]);

  const value = useMemo(
    () => ({
      user,
      authLoading,
      watchlist,
      watchlistMap,
      watchlistCounts,
      login,
      register,
      logout,
      refreshWatchlist,
      addToWatchlist,
      updateWatchlistItem,
      removeFromWatchlist,
    }),
    [
      user,
      authLoading,
      watchlist,
      watchlistMap,
      watchlistCounts,
      login,
      register,
      logout,
      refreshWatchlist,
      addToWatchlist,
      updateWatchlistItem,
      removeFromWatchlist,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
