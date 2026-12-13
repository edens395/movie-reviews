# Movie Reviews API 🎬

A REST API for a movie database with user reviews and ratings.
Built for **Assignment 1 — Movie Reviews system** (pair assignment).

> Status: project infrastructure is in place (Express + TypeScript, MongoDB, error handling, validation, tests). See [TASKS.md](TASKS.md) and the GitHub Issues for the work plan.

## Features (from the assignment)

- **Movies management** – create, update, delete, search and view movie details
  (title, release year, genre, director, actors, description, …).
- **Reviews management** – create, update, delete and view reviews of movies,
  with a numeric rating and free text.
- **Review count** – the movie details show how many reviews the movie has.
- **Ratings** – calculate and show each movie's average rating and number of reviews.
- **Users management** – registration/login and a permissions system.

## Tech stack (required)

| Area | Technology |
|------|------------|
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB via Mongoose |
| Auth | JWT |
| API docs | Swagger (OpenAPI) |
| Testing | Unit, Integration and API tests, following TDD (Jest + Supertest) |
| Version control | Git + GitHub |

Engineering requirements: separation of concerns between layers, organized project
structure, error handling and data validation.

## Planned structure

```
src/
  app.ts            # Express app (imported by tests)
  server.ts         # starts the server
  config/           # env + DB connection
  models/           # Mongoose models (User, Movie, Review)
  routes/           # Express routers
  controllers/      # HTTP layer
  services/         # business logic
  middlewares/      # auth, validation, error handling
  validators/       # request schemas
  docs/             # Swagger / OpenAPI definitions
tests/
  unit/
  integration/
  api/
```

## Design decisions (left open by the assignment)

The assignment intentionally leaves details open. Proposed decisions, to confirm as we go:

- **Public (no login):** list/search movies, view movie details, view reviews.
- **Logged-in user:** add a movie, write a review, edit/delete **their own** reviews and movies.
- **Admin:** edit/delete any movie or review, manage users and roles.
- `createdBy` (user id) is stored on every movie; every review stores its author.
- One review per user per movie; rating is an integer from 1 to 10.
- Deleting a movie deletes its reviews.

## Getting started

Requirements: Node.js 20+ and a MongoDB server (local or Atlas) for running the app.
Tests use an in-memory MongoDB (`mongodb-memory-server`), so they don't need a running DB.

```bash
npm install
cp .env.example .env   # then edit MONGO_URI / JWT_SECRET
npm run dev            # start with auto-reload
```

Health check: `GET http://localhost:3000/api/health`

| Script | What it does |
|--------|--------------|
| `npm run dev` | Run the server with auto-reload |
| `npm run build` / `npm start` | Compile to `dist/` and run it |
| `npm test` | Run all tests |
| `npm run test:unit` / `test:integration` / `test:api` | Run one kind of test |
| `npm run test:coverage` | Tests with coverage report |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript checks |

### Authentication

Register or log in to get a JWT, then send it on protected requests:

```
Authorization: Bearer <token>
```

| Method | Path | Access |
|--------|------|--------|
| POST | `/api/auth/register` | Public. New users always get role `user` |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/users` | Admin |
| GET | `/api/users/:id` | Admin |
| PATCH | `/api/users/:id/role` | Admin (not on themselves) |
| DELETE | `/api/users/:id` | Admin (not on themselves) |

### Movies

| Method | Path | Access |
|--------|------|--------|
| GET | `/api/movies` | Public. Query: `search` (title), `genre`, `director`, `actor`, `yearFrom`, `yearTo`, `sort`, `page`, `limit` |
| GET | `/api/movies/:id` | Public. Includes `averageRating` and `reviewCount` |
| POST | `/api/movies` | Logged in. The creator is saved as `createdBy` |
| PATCH | `/api/movies/:id` | Creator or admin |
| DELETE | `/api/movies/:id` | Creator or admin |

`sort` is one of `title`, `releaseYear`, `averageRating`, `reviewCount`, `createdAt`, with a `-` prefix for descending (default `-createdAt`).
A movie is unique by title + release year.

### Error format

Every error response has the same shape:

```json
{ "error": { "status": 400, "message": "Validation failed", "details": [ ... ] } }
```

## Submission checklist

- [ ] Repository is **public**
- [ ] Video showing the tests running and Swagger
- [ ] File with both students' names + IDs, repo link, video link (one partner submits)
