# MovieHub — Full-Stack MERN Movie Discovery & Watchlist Platform

**Live Demo:** https://rppmovies.vercel.app

MovieHub is a full-stack **MERN (MongoDB, Express, React, Node.js)** web application for discovering films and series, curating a personal watchlist with status tracking & notes, and publishing community ratings and reviews.

## Key Features

- **Secure Backend OMDb Proxy & Caching**: Keeps the OMDb API key server-side with parallel `Promise.all` trending fetches and an in-memory TTL cache to cut latency and API quota usage.
- **Trending Movies Infinite Carousel**: Smooth auto-scrolling reel with pause-on-hover, focus pause, manual pause/resume button, and `prefers-reduced-motion` support.
- **Debounced Live Search + Filters & Pagination**: Filter by media type (`movie`, `series`, `episode`) and release year with `AbortController` race-condition protection and OMDb pagination.
- **JWT Authentication (`httpOnly` Cookies)**: Register, sign in, and sign out with `bcryptjs` password hashing, `helmet` security headers, and rate limiting.
- **In-App Official Trailers**: Fetches official English movie trailers using the free KinoCheck API (with YouTube fallback) and plays them inline inside the movie modal via privacy-enhanced `youtube-nocookie.com` embeds.
- **Watch Free Classics Theater**: Streams 8 legal full-length public-domain films hosted by the Internet Archive in a built-in HTML5 `<video>` theater (with embedded backup player).
- **Personal Watchlist (MongoDB)**: Bookmark any movie, track viewing status (`Plan to Watch`, `Watching`, `Watched`), filter by status with live badge counts, and attach personal notes.
- **Community Star Ratings & Reviews (MongoDB Aggregation)**: Write, update, and delete 1–5 star reviews with live community averages computed via MongoDB aggregation pipelines.
- **Persistent Search History**: Synced to MongoDB for signed-in users with seamless `localStorage` fallback for guests.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Native `<dialog>` modals
- **Backend**: Node.js, Express, Mongoose, JWT (`httpOnly` cookies), `bcryptjs`, `helmet`, `express-rate-limit`
- **Database**: MongoDB
- **External API**: [OMDb API](https://www.omdbapi.com/)

## Project Structure

```text
movieSearchApp/
├── client/                 # React + Vite + Tailwind CSS v4 frontend
│   ├── public/assets/      # Static hero assets
│   └── src/
│       ├── components/     # Navbar, HeroSearch, TrendingCarousel, MovieCard, MovieModal, AuthModal, WatchlistView, MyReviewsView
│       ├── context/        # AuthContext (session + watchlist sync)
│       ├── services/       # Fetch API client
│       └── utils/          # Inline SVG poster fallback
├── server/                 # Express + MongoDB REST API
│   └── src/
│       ├── config/         # MongoDB connection
│       ├── controllers/    # Auth, Movies, Watchlist, Reviews, History
│       ├── middleware/     # JWT auth & centralized error handler
│       ├── models/         # User, WatchlistItem, Review, SearchHistory
│       ├── routes/         # REST API routes
│       └── services/       # Cached OMDb proxy service
└── package.json            # Root scripts to run API + Web concurrently
```

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Configure environment variables

Copy `server/.env.example` to `server/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/moviehub
JWT_SECRET=your_random_jwt_secret
JWT_EXPIRES_IN=7d
OMDB_API_KEY=your_omdb_api_key
CLIENT_URL=http://localhost:5173
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Run in development (API + Frontend together)

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

## Deploy Live (Vercel or Render + MongoDB Atlas)

### Option A: Vercel (Frontend + Backend Serverless in One Project)

This repository includes [`vercel.json`](./vercel.json) and [`api/index.js`](./api/index.js) so Vercel serves the built React app from its CDN and runs the Express API at `/api/*`:

1. Import `Ravi-pravin/movieSearchApp` in [Vercel](https://vercel.com/new).
2. Add environment variables in Vercel Project Settings:
   - `MONGODB_URI` — your MongoDB Atlas URI ending in `/moviehub?retryWrites=true&w=majority`
   - `OMDB_API_KEY` — your OMDb API key
   - `JWT_SECRET` — any strong random string (e.g., 32+ characters)
   - `JWT_EXPIRES_IN` — `7d`
3. Click **Deploy**.

### Option B: Render Blueprint

This repository also includes [`render.yaml`](./render.yaml) to deploy both the Express API and built React frontend under a single HTTPS URL:

1. Create a free **MongoDB Atlas** M0 cluster, add a database user, allow network access (`0.0.0.0/0`), and copy your `MONGODB_URI` connection string (adding `/moviehub` before `?`).
2. On [Render](https://render.com), click **New + -> Blueprint**, connect this GitHub repo, and supply `MONGODB_URI` and `OMDB_API_KEY` when prompted (`JWT_SECRET` is auto-generated).
3. Render runs `npm run render:build`, starts the Express server serving `client/dist`, and verifies `/api/health`.

## REST API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | API & MongoDB health check |
| `POST` | `/api/auth/register` | Public | Create user account & set JWT cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user & set JWT cookie |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | Required | Get current signed-in user |
| `GET` | `/api/movies/trending` | Public | Parallel cached trending movies + community ratings |
| `GET` | `/api/movies/search?q=&page=&type=&year=` | Public | Search OMDb catalog with filters & pagination |
| `GET` | `/api/movies/:imdbID` | Optional | Full movie details + community stats + user watchlist entry |
| `GET` | `/api/watchlist` | Required | Get user watchlist & status counts |
| `POST` | `/api/watchlist` | Required | Add/upsert movie to watchlist |
| `PATCH` | `/api/watchlist/:imdbID` | Required | Update watchlist status or personal notes |
| `DELETE` | `/api/watchlist/:imdbID` | Required | Remove movie from watchlist |
| `GET` | `/api/reviews/movie/:imdbID` | Optional | Get reviews & aggregated rating for a movie |
| `GET` | `/api/reviews/mine` | Required | Get all reviews written by current user |
| `POST` | `/api/reviews/movie/:imdbID` | Required | Create or update user's review for a movie |
| `DELETE` | `/api/reviews/:id` | Required | Delete user's own review |
| `GET` | `/api/history` | Required | Get user's recent searches |
| `POST` | `/api/history` | Required | Save a search query |
| `DELETE` | `/api/history` | Required | Clear search history |

## Author

**Ravi Pravin P** — Front-End / Full-Stack Web Developer
