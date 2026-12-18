import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { AllMoviesPage } from './pages/AllMoviesPage.jsx';
import { MovieDetailsPage } from './pages/MovieDetailsPage.jsx';
import { WatchlistPage } from './pages/WatchlistPage.jsx';
import { WatchedPage } from './pages/WatchedPage.jsx';
import { FavoritesPage } from './pages/FavoritesPage.jsx';
import { StatisticsPage } from './pages/StatisticsPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="movies" element={<AllMoviesPage />} />
          <Route path="movies/:id" element={<MovieDetailsPage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
          <Route path="watched" element={<WatchedPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="statistics" element={<StatisticsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
