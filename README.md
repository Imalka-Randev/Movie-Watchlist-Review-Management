# Movie Watchlist & Review Management

A personal full-stack web application for organizing movie collections, tracking watchlist status and completion history, recording personal ratings and reviews, and visualizing viewing habits—built with React, Express, and local atomic JSON file storage.

---

## 1. Project Overview

**Movie Watchlist & Review Management** provides a centralized personal movie collection with a responsive cinematic dark-theme interface. Users can manually add movies, organize titles into `PLANNED`, `WATCHING`, and `WATCHED` states, record personal ratings (`1–10`) and written reviews, mark favorites, search and filter their library, and explore live viewing insights through interactive charts.

This application is intentionally designed as a lightweight, single-user full-stack system with **no database server, no authentication, no streaming, no payments, and no external movie API dependency**—all movie records are entered manually and persisted locally in a backend-managed JSON file.

---

## 2. Project Objectives

- Simplify the organization of personal movie collections.
- Provide a convenient way to track viewing status (`PLANNED`, `WATCHING`, `WATCHED`) and watch history (`watchedDate`).
- Deliver meaningful, live statistics about viewing preferences, genres, activity over time, and total watch time.
- Demonstrate clean REST API design, input validation, reusable React components, and safe atomic file-based persistence.

---

## 3. Main Features

- **Movie CRUD Management:** Add, view, edit, and delete movie records using a reusable Add/Edit modal (`MovieFormModal`) and confirmation dialog (`ConfirmDeleteModal`).
- **Watchlist Status Tracking:** Organize movies across `PLANNED`, `WATCHING`, and `WATCHED` with automatic `watchedDate` management on status changes.
- **Personal Ratings & Reviews:** Assign optional `1–10` ratings and write or edit personal reviews both in the movie form modal and directly on the Movie Details page.
- **Favorites Management:** Toggle favorite status on any movie and browse all favorited titles in a dedicated **Favorites** view.
- **Dedicated Collection Views:** Separate views for **Dashboard**, **All Movies**, **Movie Details** (`/movies/:id`), **Watchlist**, **Watched**, **Favorites**, and **Statistics**.
- **Backend-Powered Search & Filtering:** Case-insensitive title search plus individual or combined filtering by genre, release year, watch status, and rating via `GET /api/movies`.
- **Dashboard & Viewing Insights:** Live summary metrics (total movies, watched count, watchlist count, average rating, total watch time), recently added movies, genre distribution bar chart, viewing activity area chart, status breakdown bars, and an accessible genre table.
- **Cinematic Dark Theme & Accessibility:** Built around the proposal palette (`#E50914`, `#101827`, `#243044`, `#F9FAFB`, `#FACC15`), responsive across desktop, tablet, and mobile viewports, with native `<dialog>` modals, keyboard focus rings, and consistent loading, empty, and error states.

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7 |
| **Backend** | Node.js (ES Modules), Express 5, CORS, dotenv |
| **Communication** | REST API, JSON, Axios |
| **Data Storage** | Local JSON file (`backend/data/movies.json`) managed atomically by the backend |
| **Visualization & Icons** | Recharts, Lucide React |
| **Development Tools** | VS Code, Git, GitHub, Postman |

---

## 5. Project Folder Structure

```text
Movie Watchlist/
├── Documents/
│   ├── Movie_Watchlist_Project_Proposal.pdf
│   └── REQUIREMENTS_CHECKLIST.md
├── backend/
│   ├── data/
│   │   └── movies.json
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js
│   │   ├── controllers/
│   │   │   ├── healthController.js
│   │   │   ├── movieController.js
│   │   │   └── statisticsController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── notFoundHandler.js
│   │   ├── routes/
│   │   │   ├── healthRoutes.js
│   │   │   ├── index.js
│   │   │   ├── movieRoutes.js
│   │   │   └── statisticsRoutes.js
│   │   ├── services/
│   │   │   ├── movieService.js
│   │   │   ├── movieStorageService.js
│   │   │   └── statisticsService.js
│   │   ├── utils/
│   │   │   ├── AppError.js
│   │   │   ├── movieModel.js
│   │   │   └── movieValidation.js
│   │   └── app.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   │   └── cinema-mark.svg
│   │   ├── components/
│   │   │   ├── charts/
│   │   │   │   ├── GenreDistributionChart.jsx
│   │   │   │   └── ViewingActivityChart.jsx
│   │   │   ├── ConfirmDeleteModal.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── LoadingState.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── MovieFormModal.jsx
│   │   │   └── StatCard.jsx
│   │   ├── hooks/
│   │   │   ├── useMovies.js
│   │   │   └── useStatistics.js
│   │   ├── layouts/
│   │   │   └── MainLayout.jsx
│   │   ├── pages/
│   │   │   ├── AllMoviesPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── FavoritesPage.jsx
│   │   │   ├── MovieDetailsPage.jsx
│   │   │   ├── StatisticsPage.jsx
│   │   │   ├── WatchedPage.jsx
│   │   │   └── WatchlistPage.jsx
│   │   ├── services/
│   │   │   ├── apiClient.js
│   │   │   ├── movieApi.js
│   │   │   └── statisticsApi.js
│   │   ├── utils/
│   │   │   └── movieConstants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 6. System Architecture

```text
Browser (User Interaction)
   │
   ▼
React Frontend (Vite + Tailwind CSS + React Router + Recharts)
   │  HTTP / JSON via Axios (VITE_API_BASE_URL)
   ▼
Express Backend (Validation, CRUD, Filtering, Statistics, Error Handling)
   │  Serialized queue + atomic temp-file & rename writes
   ▼
Local JSON File (backend/data/movies.json)
```

- The React frontend communicates with the Express backend strictly over JSON REST endpoints.
- All validation, CRUD operations, search/filtering, and statistics aggregation live inside the backend service/utility layers.
- All write operations to `backend/data/movies.json` are serialized and written atomically to prevent file corruption.

---

## 7. Prerequisites

- **Node.js** `v20+` (developed and verified on Node.js `v24.22.3`)
- **npm** `v10+`

---

## 8. Backend Setup Instructions

```bash
cd backend
npm install
```

Optionally copy the environment template if you want to customize settings:

```bash
cp .env.example .env
```

Start the backend server:

```bash
# Development (auto-restarts on file changes using Node --watch)
npm run dev

# Production / standard start
npm start
```

The backend runs by default at `http://localhost:5001` (API base: `http://localhost:5001/api`).

> **Note:** Port `5001` is used by default to avoid conflicts with macOS AirPlay Receiver on port `5000`.

---

## 9. Frontend Setup Instructions

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Optionally copy the environment template:

```bash
cp .env.example .env
```

Start the Vite development server:

```bash
npm run dev
```

The frontend runs at `http://localhost:5173`.

To build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## 10. Environment Configuration

### Backend (`backend/.env.example`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `5001` | Port on which the Express server listens |
| `NODE_ENV` | `development` | Runtime environment (`development` / `production`) |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin for CORS requests |
| `DATA_FILE_PATH` | `./data/movies.json` | Path to the local JSON storage file (resolved relative to `backend/`) |

### Frontend (`frontend/.env.example`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:5001/api` | Base URL for all Axios backend API requests |

---

## 11. API Endpoint Documentation

Base URL: `http://localhost:5001/api`

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Check backend health and uptime | `200 OK` |
| `GET` | `/api/movies` | List all movies; supports optional search & filter query params | `200 OK` |
| `GET` | `/api/movies/:id` | Retrieve a single movie record by ID | `200 OK` |
| `POST` | `/api/movies` | Validate and create a new movie record | `201 Created` |
| `PUT` | `/api/movies/:id` | Update movie details, status, rating, review, favorite, or watchedDate | `200 OK` |
| `DELETE` | `/api/movies/:id` | Permanently remove a movie record | `200 OK` |
| `GET` | `/api/statistics` | Return live aggregate collection & viewing statistics | `200 OK` |

### Query Parameters for `GET /api/movies`

All filters can be used individually or combined:
- `title` – Case-insensitive substring search on movie title
- `genre` – Case-insensitive genre match
- `releaseYear` – Exact 4-digit release year (`1888` to current year + 5)
- `status` – Exact watch status (`PLANNED`, `WATCHING`, or `WATCHED`)
- `rating` – Exact integer rating (`1`–`10`)

Example:
```http
GET /api/movies?genre=Sci-Fi&status=WATCHED&releaseYear=2010&rating=9
```

### Movie Data Model (14 Fields)

```json
{
  "id": "a199b37e-d240-44a9-a740-dffd1bc621dc",
  "title": "Inception",
  "releaseYear": 2010,
  "genre": "Sci-Fi",
  "duration": 148,
  "director": "Christopher Nolan",
  "posterUrl": "https://example.com/inception.jpg",
  "description": "A thief enters dreams to steal corporate secrets.",
  "status": "WATCHED",
  "rating": 9,
  "review": "Brilliant layered storytelling and unforgettable score.",
  "isFavorite": true,
  "addedDate": "2026-12-20T12:00:00.000Z",
  "watchedDate": "2026-12-20"
}
```

### Validation & Error Response Format

Invalid inputs (missing `title`, invalid `status`, out-of-range `rating`, invalid year/duration/boolean/date, or malformed JSON) return `400 Bad Request`; nonexistent IDs return `404 Not Found`:

```json
{
  "status": "error",
  "message": "Movie validation failed",
  "details": [
    {
      "field": "rating",
      "message": "rating must be an integer between 1 and 10"
    }
  ]
}
```

### Statistics Response (`GET /api/statistics`)

Returns live metrics calculated strictly from stored records:
- `totalMovies`, `watchedMovies`, `plannedMovies`, `watchingMovies`, `watchlistMovies`, `favoriteMovies`, `ratedMovies`, `averageRating`
- `genreDistribution` (`[{ "genre": "Sci-Fi", "count": 2 }]`)
- `viewingActivity` (`[{ "month": "2026-12", "label": "Dec 2026", "count": 1 }]`)
- `totalWatchTime` (`{ "totalMinutes": 150, "hours": 2, "minutes": 30, "formatted": "2h 30m" }` calculated exclusively from `WATCHED` movies)

---

## 12. JSON Storage Explanation

Persistence is managed by `backend/src/services/movieStorageService.js` independently of Express controllers:

1. **Serialized Concurrency Queue:** All read, write, and read-modify-write (`mutateMovies`) operations are queued on an internal promise chain so concurrent API requests never race or drop updates.
2. **Atomic File Writes:** Updates are written to a unique temporary file in the same directory (`.movies.json.<pid>.<uuid>.tmp`), flushed to disk via `fileHandle.sync()`, and atomically swapped into place with `fs.rename()`. Any failed write cleans up the temp file without altering `movies.json`.
3. **Missing-File & Corruption Safety:** If `movies.json` does not exist (`ENOENT`), parent directories are created and `[]` is initialized safely. If `movies.json` contains empty, malformed, or non-array JSON, the service refuses to overwrite it and returns a clear `500` storage error so existing data is never silently destroyed.

---

## 13. Application Screenshots

*Add captured UI screenshots into a `screenshots/` folder (or update the paths below) before final submission:*

- **Dashboard:** `![Dashboard](./screenshots/dashboard.png)` – Summary metric cards, Recharts genre distribution & viewing activity charts, and recently added movies.
- **All Movies (Search & Filters):** `![All Movies](./screenshots/all-movies.png)` – Search bar, genre/year/status/rating filters, and responsive poster grid.
- **Movie Details & Review Editor:** `![Movie Details](./screenshots/movie-details.png)` – Full metadata, status switcher, favorite toggle, inline rating/review form, Edit modal, and Delete confirmation dialog.
- **Watchlist / Watched / Favorites:** `![Collection Views](./screenshots/collection-views.png)` – Dedicated filtered views for active watchlist items, completed history, and favorites.
- **Statistics & Viewing Insights:** `![Statistics](./screenshots/statistics.png)` – Full analytics cards, charts, watch status breakdown, and genre summary table.

---

## 14. Testing Information

### Automated Verification Executed

- **JSON Storage Edge-Case Suite:** Verified missing file initialization (`[]`), 10 concurrent write operations with `0` lost updates and `0` leftover temp files, and non-destructive rejection of corrupted JSON.
- **Backend REST API & Validation Suite (14 Scenarios):** Verified `GET /api/health`, empty collection handling, movie creation, rejection of missing title / invalid rating (`15`) / invalid status (`COMPLETED`) / invalid optional fields, retrieval by ID, `404` on missing IDs, updates preserving `id` & `addedDate`, automatic `watchedDate` transitions, title search, single & combined filters, deletion + repeat `404`, and persistence across Express server restarts.
- **Statistics API Suite:** Verified empty and populated `GET /api/statistics` responses, confirming `totalWatchTime` sums only `WATCHED` movie durations.
- **Simultaneous Backend + Frontend Integration & Production Build:** Verified Express (`:5001`) + Vite (`:5173`) running concurrently, CORS headers, Vite module transformation across all 12 core pages/components, full 15-step workflow persistence across backend restarts, and a clean zero-warning production build (`npm --prefix frontend run build`).

### Manual Browser Walkthrough Checklist

Run both servers (`npm --prefix backend run dev` and `npm --prefix frontend run dev`) and open `http://localhost:5173` to visually confirm:
1. Add a movie via **+ Add Movie** and confirm Dashboard metrics & Recently Added update immediately.
2. Open the movie card to inspect **Movie Details** (`/movies/:id`), edit details via **Edit Movie**, switch status (`Planned` → `Watching` → `Watched`), save a rating (`1–10`) and review, and toggle **Favorite**.
3. Verify the movie appears accurately under **Watchlist**, **Watched**, **Favorites**, and **Statistics**.
4. Test search, combined filters, and **Clear filters** on **All Movies**.
5. Delete a movie through the confirmation dialog and confirm counts & charts refresh cleanly.
6. Test desktop, tablet, and mobile layouts (including the mobile sidebar drawer).
