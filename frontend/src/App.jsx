import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { AllMoviesPage } from './pages/AllMoviesPage.jsx';
import { ComingSoonPage } from './pages/ComingSoonPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="movies" element={<AllMoviesPage />} />
          <Route
            path="watchlist"
            element={
              <ComingSoonPage
                title="Watchlist"
                description="Planned and currently watching movies."
              />
            }
          />
          <Route
            path="watched"
            element={
              <ComingSoonPage
                title="Watched"
                description="Completed titles with personal ratings and watch dates."
              />
            }
          />
          <Route
            path="favorites"
            element={
              <ComingSoonPage
                title="Favorites"
                description="Your favorite movies collected in one view."
              />
            }
          />
          <Route
            path="statistics"
            element={
              <ComingSoonPage
                title="Statistics"
                description="Expanded charts and viewing insights."
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
