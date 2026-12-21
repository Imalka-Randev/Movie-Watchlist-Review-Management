# Movie Watchlist & Review Management

A personal full-stack web application for organizing movies, tracking watchlist status, recording personal ratings and reviews, and viewing collection statistics.

## Prerequisites

- **Node.js** `v20+`
- **npm** `v10+`

## Quick Start

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

- Runs on `http://localhost:5001` (API base: `http://localhost:5001/api`).
- Pre-loaded with 12 sample movies in `backend/data/movies.json`.
- Optional: copy `backend/.env.example` to `backend/.env` to customize `PORT`, `CORS_ORIGIN`, or `DATA_FILE_PATH`.

### 2. Start the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

- Open `http://localhost:5173` in your browser.
- Optional: copy `frontend/.env.example` to `frontend/.env` to customize `VITE_API_BASE_URL`.

## How to Use the App

- **Dashboard (`/`):** View collection totals, average rating, total watch time, genre and viewing activity charts, and recently added movies.
- **Add a Movie:** Click **+ Add Movie** in the top bar, fill in the details, and save.
- **All Movies (`/movies`):** Search by title and filter by genre, release year, status, or rating.
- **Movie Details (`/movies/:id`):** Click any movie card to view full details, edit information, switch watch status (`Planned`, `Watching`, `Watched`), toggle favorite, save a rating (`1–10`) and review, or delete the movie.
- **Watchlist (`/watchlist`):** Track `Planned` and `Watching` movies.
- **Watched (`/watched`):** Browse completed movies with ratings and completion dates.
- **Favorites (`/favorites`):** Access movies marked as favorites.
- **Statistics (`/statistics`):** Explore genre distribution, monthly viewing activity, watch status breakdown, and total watch time.

## Production Build

```bash
cd frontend
npm run build
npm run preview
```
