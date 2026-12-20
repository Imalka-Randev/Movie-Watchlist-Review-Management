import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout.jsx';
import { LoadingState } from './components/LoadingState.jsx';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage }))
);
const AllMoviesPage = lazy(() =>
  import('./pages/AllMoviesPage.jsx').then((m) => ({ default: m.AllMoviesPage }))
);
const MovieDetailsPage = lazy(() =>
  import('./pages/MovieDetailsPage.jsx').then((m) => ({ default: m.MovieDetailsPage }))
);
const WatchlistPage = lazy(() =>
  import('./pages/WatchlistPage.jsx').then((m) => ({ default: m.WatchlistPage }))
);
const WatchedPage = lazy(() =>
  import('./pages/WatchedPage.jsx').then((m) => ({ default: m.WatchedPage }))
);
const FavoritesPage = lazy(() =>
  import('./pages/FavoritesPage.jsx').then((m) => ({ default: m.FavoritesPage }))
);
const StatisticsPage = lazy(() =>
  import('./pages/StatisticsPage.jsx').then((m) => ({ default: m.StatisticsPage }))
);

const PageFallback = () => <LoadingState label="Loading page..." />;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route
            index
            element={
              <Suspense fallback={<PageFallback />}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="movies"
            element={
              <Suspense fallback={<PageFallback />}>
                <AllMoviesPage />
              </Suspense>
            }
          />
          <Route
            path="movies/:id"
            element={
              <Suspense fallback={<PageFallback />}>
                <MovieDetailsPage />
              </Suspense>
            }
          />
          <Route
            path="watchlist"
            element={
              <Suspense fallback={<PageFallback />}>
                <WatchlistPage />
              </Suspense>
            }
          />
          <Route
            path="watched"
            element={
              <Suspense fallback={<PageFallback />}>
                <WatchedPage />
              </Suspense>
            }
          />
          <Route
            path="favorites"
            element={
              <Suspense fallback={<PageFallback />}>
                <FavoritesPage />
              </Suspense>
            }
          />
          <Route
            path="statistics"
            element={
              <Suspense fallback={<PageFallback />}>
                <StatisticsPage />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
