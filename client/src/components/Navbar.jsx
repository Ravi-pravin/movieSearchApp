import { useState } from 'react';
import { Film, PlayCircle, Bookmark, MessageSquareText, Menu, X, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar({ activeTab, onChangeTab, onOpenAuth }) {
  const { user, watchlistCounts, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'explore', label: 'Explore', icon: Film },
    { id: 'watch', label: 'Watch Free', icon: PlayCircle },
    { id: 'watchlist', label: 'Watchlist', icon: Bookmark, badge: watchlistCounts.all },
    { id: 'reviews', label: 'My Reviews', icon: MessageSquareText },
  ];

  const handleSelect = (id) => {
    onChangeTab(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090d]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('explore')}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e50914] rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e50914] text-white shadow-lg shadow-[#e50914]/30">
            <Film className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-white leading-none">
              Movie<span className="text-[#e50914]">Hub</span>
            </span>
            <span className="block text-[10px] font-medium tracking-widest text-zinc-400 uppercase mt-0.5">
              MERN Cinema
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navItems.map(({ id, label, icon: Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span className="rounded-full bg-[#e50914] px-2 py-0.5 text-xs font-semibold text-white">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Auth Actions (Desktop) */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 py-1 pr-3.5 pl-1.5">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white uppercase"
                  style={{ backgroundColor: user.avatarColor || '#e50914' }}
                  aria-hidden="true"
                >
                  {user.name.slice(0, 1)}
                </span>
                <span className="max-w-[120px] truncate text-sm font-medium text-zinc-100">
                  {user.name}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-200"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="flex items-center gap-2 rounded-lg bg-[#e50914] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#e50914]/25 transition hover:bg-[#f6121d]"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Sign In
            </button>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0d0d13] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {navItems.map(({ id, label, icon: Icon, badge }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    active ? 'bg-white/10 text-white' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </span>
                  {typeof badge === 'number' && badge > 0 && (
                    <span className="rounded-full bg-[#e50914] px-2 py-0.5 text-xs font-semibold text-white">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-4">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white uppercase"
                    style={{ backgroundColor: user.avatarColor || '#e50914' }}
                  >
                    {user.name.slice(0, 1)}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{user.name}</p>
                    <p className="text-xs text-zinc-400">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth('login');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#e50914] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign In / Create Account
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
