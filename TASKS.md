# Tasks

Work breakdown for the Movie Reviews assignment. Each section is also a GitHub Issue.

## 1. Project setup: Node.js + Express + TypeScript

- [ ] Initialize npm project with TypeScript (tsconfig, strict mode)
- [ ] Add Express, dotenv, nodemon/ts-node-dev scripts (dev, build, start)
- [ ] ESLint + Prettier configuration
- [ ] .env.example with PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN
- [ ] Folder structure: routes / controllers / services / models / middlewares / validators / utils / tests
- [ ] Split app.ts (Express app) from server.ts (listen) so tests can import the app

## 2. MongoDB connection with Mongoose

- [ ] DB connection module with env-based URI
- [ ] Separate test database (mongodb-memory-server) for tests
- [ ] Graceful connect/disconnect handling

## 3. Error handling and validation infrastructure

- [ ] Custom AppError class with HTTP status codes
- [ ] Central error-handling middleware (validation, CastError, duplicate key, 404, 500)
- [ ] Request validation middleware (e.g. Zod or Joi) for body / params / query
- [ ] Consistent JSON error response format
- [ ] 404 handler for unknown routes

## 4. User model and authentication (JWT)

- [ ] User model: username, email (unique), password hash, role (user/admin), timestamps
- [ ] Password hashing with bcrypt; never return the hash in responses
- [ ] POST /api/auth/register with validation
- [ ] POST /api/auth/login returns JWT
- [ ] GET /api/auth/me returns the current user
- [ ] authenticate middleware (verifies Bearer token)
- [ ] TDD: unit + integration tests for register/login/token errors

## 5. Authorization / permissions system

- [ ] authorize(...roles) middleware for role-based access
- [ ] Ownership check: only the creator (or admin) may edit/delete a resource
- [ ] Decide and document which endpoints are public vs. require login (see README decisions)
- [ ] Admin-only user management: list users, change role, delete user
- [ ] Tests for 401 (no token) / 403 (wrong role or not owner) cases

## 6. Movie model

- [ ] Fields: title, releaseYear, genres[], director, actors[], description
- [ ] createdBy (ref User) saved with the movie
- [ ] Derived fields: averageRating, reviewCount (kept updated or computed by aggregation)
- [ ] Schema validation (required fields, year range, etc.) and indexes for search
- [ ] Unit tests for model validation

## 7. Movies CRUD API

- [ ] POST /api/movies (authenticated)
- [ ] GET /api/movies (list, with pagination)
- [ ] GET /api/movies/:id (details incl. review count and average rating)
- [ ] PUT/PATCH /api/movies/:id (owner or admin)
- [ ] DELETE /api/movies/:id (owner or admin) and decide what happens to its reviews (cascade delete)
- [ ] Validation of body and ObjectId params
- [ ] Controller / service separation
- [ ] Integration + API tests (TDD)

## 8. Movie search and filtering

- [ ] Search by title (partial, case-insensitive)
- [ ] Filter by genre, director, actor, release year (range)
- [ ] Sort (e.g. by rating, year, title) and pagination
- [ ] Tests for search and filter combinations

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

