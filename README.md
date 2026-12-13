# Movie Reviews API 🎬

A REST API for a movie database with user reviews and ratings.
Built for **Assignment 1 — Movie Reviews system** (pair assignment).

> Status: project setup. See [TASKS.md](TASKS.md) and the GitHub Issues for the work plan.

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

_Coming soon_ (install, `.env`, run, test, Swagger at `/api-docs`).

## Submission checklist

- [ ] Repository is **public**
- [ ] Video showing the tests running and Swagger
- [ ] File with both students' names + IDs, repo link, video link (one partner submits)
