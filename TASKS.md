# Tasks

Work breakdown for the Movie Reviews assignment. Each section is also a GitHub Issue.

## 1. Project setup: Node.js + Express + TypeScript

- [x] Initialize npm project with TypeScript (tsconfig, strict mode)
- [x] Add Express, dotenv, nodemon/ts-node-dev scripts (dev, build, start)
- [x] ESLint + Prettier configuration
- [x] .env.example with PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN
- [x] Folder structure: routes / controllers / services / models / middlewares / validators / utils / tests
- [x] Split app.ts (Express app) from server.ts (listen) so tests can import the app

## 2. MongoDB connection with Mongoose

- [x] DB connection module with env-based URI
- [x] Separate test database (mongodb-memory-server) for tests
- [x] Graceful connect/disconnect handling

## 3. Error handling and validation infrastructure

- [x] Custom AppError class with HTTP status codes
- [x] Central error-handling middleware (validation, CastError, duplicate key, 404, 500)
- [x] Request validation middleware (e.g. Zod or Joi) for body / params / query
- [x] Consistent JSON error response format
- [x] 404 handler for unknown routes

## 4. User model and authentication (JWT)

- [x] User model: username, email (unique), password hash, role (user/admin), timestamps
- [x] Password hashing with bcrypt; never return the hash in responses
- [x] POST /api/auth/register with validation
- [x] POST /api/auth/login returns JWT
- [x] GET /api/auth/me returns the current user
- [x] authenticate middleware (verifies Bearer token)
- [x] TDD: unit + integration tests for register/login/token errors

## 5. Authorization / permissions system

- [x] authorize(...roles) middleware for role-based access
- [x] Ownership check: only the creator (or admin) may edit/delete a resource
- [x] Decide and document which endpoints are public vs. require login (see README decisions)
- [x] Admin-only user management: list users, change role, delete user
- [x] Tests for 401 (no token) / 403 (wrong role or not owner) cases

## 6. Movie model

- [x] Fields: title, releaseYear, genres[], director, actors[], description
- [x] createdBy (ref User) saved with the movie
- [x] Derived fields: averageRating, reviewCount (kept updated or computed by aggregation)
- [x] Schema validation (required fields, year range, etc.) and indexes for search
- [x] Unit tests for model validation

## 7. Movies CRUD API

- [x] POST /api/movies (authenticated)
- [x] GET /api/movies (list, with pagination)
- [x] GET /api/movies/:id (details incl. review count and average rating)
- [x] PATCH /api/movies/:id (owner or admin)
- [x] DELETE /api/movies/:id (owner or admin)
- [ ] Cascade delete the movie's reviews (with Reviews, #10)
- [x] Validation of body and ObjectId params
- [x] Controller / service separation
- [x] Integration + API tests (TDD)

## 8. Movie search and filtering

- [x] Search by title (partial, case-insensitive)
- [x] Filter by genre, director, actor, release year (range)
- [x] Sort (e.g. by rating, year, title) and pagination
- [x] Tests for search and filter combinations

## 9. Review model

- [ ] Fields: movie (ref), user (ref), rating (number, e.g. 1-10), text, timestamps
- [ ] Validation: rating range, text length
- [ ] Unique index (movie, user): one review per user per movie
- [ ] Unit tests for model validation

## 10. Reviews CRUD API

- [ ] POST /api/movies/:movieId/reviews (authenticated)
- [ ] GET /api/movies/:movieId/reviews (public, paginated)
- [ ] GET /api/reviews/:id
- [ ] PUT/PATCH /api/reviews/:id (author only)
- [ ] DELETE /api/reviews/:id (author or admin)
- [ ] Return 404 when the movie does not exist
- [ ] Integration + API tests (TDD)

## 11. Movie rating: average rating and review count

- [ ] Compute average rating and number of reviews per movie (aggregation or stored + updated on review create/update/delete)
- [ ] Show review count in movie details (explicit requirement)
- [ ] Show average rating in movie details and list
- [ ] Optional: GET /api/movies/top-rated
- [ ] Unit tests for the rating calculation + integration tests that it updates correctly

## 12. Swagger / OpenAPI documentation

- [ ] swagger-ui-express served at /api-docs
- [ ] Document every endpoint: params, bodies, responses, error codes
- [ ] Schemas for User, Movie, Review, Error
- [ ] Bearer JWT security scheme so protected endpoints can be tried from Swagger UI

## 13. Testing setup and coverage (TDD)

- [ ] Jest + ts-jest + Supertest configured
- [ ] mongodb-memory-server for integration/API tests
- [ ] Separate unit / integration / api test folders and npm scripts
- [ ] Write tests before implementation for each feature (TDD)
- [ ] Coverage report (npm run test:coverage)
- [ ] Optional: GitHub Actions CI running lint + tests on every push/PR

## 14. Seed data

- [ ] Seed script with sample users (incl. admin), movies and reviews for the demo

## 15. Submission

- [ ] README: setup, env vars, run, test, API overview, design decisions
- [ ] Make the GitHub repository PUBLIC
- [ ] Record a video showing the tests running and Swagger
- [ ] Submission file: both students' names + ID numbers, repo link, video link (one partner submits)

