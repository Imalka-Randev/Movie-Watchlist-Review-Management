import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  Film,
  Heart,
  LayoutDashboard,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import cinemaMark from '../assets/cinema-mark.svg';
import { MovieFormModal } from '../components/MovieFormModal.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'All Movies', icon: Film, end: false },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/watched', label: 'Watched', icon: CheckCircle2 },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
];

const getRouteTitle = (pathname) => {
  if (pathname === '/') return 'Dashboard';
  if (pathname === '/movies') return 'All Movies';
  if (pathname.startsWith('/movies/')) return 'Movie Details';
  if (pathname === '/watchlist') return 'Watchlist';
  if (pathname === '/watched') return 'Watched';
  if (pathname === '/favorites') return 'Favorites';
  if (pathname === '/statistics') return 'Statistics';
  return 'Movie Watchlist';
};

export const MainLayout = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'add',
    movie: null,
  });
  const [refreshKey, setRefreshKey] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState(null);

  const currentPageTitle = getRouteTitle(location.pathname);

  useEffect(() => {
    document.title = `${currentPageTitle} | Movie Watchlist`;
    setMobileMenuOpen(false);
  }, [currentPageTitle, location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!feedbackMessage) return undefined;
    const timer = setTimeout(() => setFeedbackMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [feedbackMessage]);

  const showFeedback = useCallback((message) => {
    setFeedbackMessage(message);
  }, []);

  const notifyDataChanged = useCallback((message = null) => {
    setRefreshKey((prev) => prev + 1);
    if (message) {
      setFeedbackMessage(message);
    }
  }, []);

  const openAddMovieModal = useCallback(() => {
    setModalState({ isOpen: true, mode: 'add', movie: null });
  }, []);

  const openEditMovieModal = useCallback((movie) => {
    setModalState({ isOpen: true, mode: 'edit', movie });
  }, []);

  const closeMovieModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleMovieSaved = useCallback((savedMovie, mode) => {
    setRefreshKey((prev) => prev + 1);
    const title = savedMovie?.title ? `"${savedMovie.title}"` : 'Movie';
    setFeedbackMessage(
      mode === 'edit' ? `${title} updated successfully.` : `${title} added to your collection.`
    );
  }, []);

  return (
    <div className="min-h-screen bg-cinema-bg text-cinema-text">
      <a
        href="#main-content"
        className="skip-link fixed left-4 top-4 z-50 rounded-lg bg-cinema-primary px-4 py-2 text-sm font-semibold text-cinema-text shadow-lg"
      >
        Skip to main content
      </a>

      {/* Mobile sidebar backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-cinema-border/70 bg-[#0c1320] transition-transform duration-200 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-cinema-border/70 px-5">
          <NavLink to="/" className="flex items-center gap-2.5">
            <img src={cinemaMark} alt="" className="h-7 w-7" aria-hidden="true" />
            <span className="text-sm font-bold tracking-wider text-cinema-text uppercase">
              Movie Watchlist
            </span>
          </NavLink>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-cinema-muted hover:bg-cinema-surface hover:text-cinema-text lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-5">
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex min-h-10 items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-cinema-primary/15 text-cinema-primary'
                        : 'text-cinema-muted hover:bg-cinema-surface/70 hover:text-cinema-text'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-cinema-border/70 p-4">
          <p className="text-xs text-cinema-muted">Personal Movie Collection</p>
          <p className="mt-0.5 text-[11px] text-cinema-muted/75">Local JSON Storage</p>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-cinema-border/70 bg-cinema-bg/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-cinema-border bg-cinema-surface text-cinema-text hover:bg-cinema-surface-elevated lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <p className="text-sm font-medium text-cinema-muted">{currentPageTitle}</p>
          </div>

          <button
            type="button"
            onClick={openAddMovieModal}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-cinema-primary px-4 py-2 text-sm font-semibold text-cinema-text shadow-sm transition hover:bg-cinema-primary-hover cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Movie</span>
          </button>
        </header>

        {/* Global polite feedback banner */}
        <div aria-live="polite" className="px-4 sm:px-6 lg:px-8">
          {feedbackMessage && (
            <div className="mx-auto mt-4 flex max-w-7xl items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-3 text-sm text-emerald-200">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>{feedbackMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackMessage(null)}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-emerald-200/80 hover:bg-emerald-500/15 hover:text-emerald-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet
              context={{
                openAddMovieModal,
                openEditMovieModal,
                notifyDataChanged,
                showFeedback,
                refreshKey,
              }}
            />
          </div>
        </main>
      </div>

      <MovieFormModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        initialMovie={modalState.movie}
        onClose={closeMovieModal}
        onSaved={handleMovieSaved}
      />
    </div>
  );
};
