/** OpenAPI (Swagger) description of the API, served at /api-docs. */

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: object) => ({ content: { 'application/json': { schema } } });
const errorResponse = (description: string) => ({ description, ...json(ref('Error')) });

const idParam = (name = 'id', description = 'MongoDB ObjectId') => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'string', example: '665f1c2b8e4a2c1d9f0b1234' },
});

const auth = [{ bearerAuth: [] }];

const errors = {
  badRequest: errorResponse('Invalid input'),
  unauthorized: errorResponse('Missing or invalid token'),
  forbidden: errorResponse('Not allowed (not the creator / not an admin)'),
  notFound: errorResponse('Not found'),
};

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Movie Reviews API',
    version: '1.0.0',
    description:
      'REST API for movies and reviews. Log in (or sign up), copy the token and click **Authorize** to call protected endpoints.',
  },
  tags: [{ name: 'Auth' }, { name: 'Users' }, { name: 'Movies' }, { name: 'Reviews' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              status: { type: 'integer', example: 400 },
              message: { type: 'string', example: 'Validation failed' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    path: { type: 'string', example: 'title' },
                    message: { type: 'string', example: 'Required' },
                    location: { type: 'string', enum: ['body', 'params', 'query'] },
                  },
                },
              },
            },
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          username: { type: 'string', example: 'eden' },
          email: { type: 'string', example: 'eden@example.com' },
          isAdmin: { type: 'boolean', example: false },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthResult: {
        type: 'object',
        properties: { user: ref('User'), token: { type: 'string' } },
      },
      SignupInput: {
        type: 'object',
        required: ['username', 'email', 'password'],
        properties: {
          username: { type: 'string', minLength: 3, maxLength: 30, example: 'eden' },
          email: { type: 'string', format: 'email', example: 'eden@example.com' },
          password: { type: 'string', minLength: 8, example: 'Password123' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'eden@example.com' },
          password: { type: 'string', example: 'Password123' },
        },
      },
      MovieInput: {
        type: 'object',
        required: ['title', 'releaseYear', 'genres', 'director'],
        properties: {
          title: { type: 'string', example: 'Inception' },
          releaseYear: { type: 'integer', minimum: 1888, example: 2010 },
          genres: { type: 'array', items: { type: 'string' }, example: ['Sci-Fi', 'Action'] },
          director: { type: 'string', example: 'Christopher Nolan' },
          actors: { type: 'array', items: { type: 'string' }, example: ['Leonardo DiCaprio'] },
          description: { type: 'string', example: 'A thief who steals secrets through dreams.' },
        },
      },
      Movie: {
        allOf: [
          ref('MovieInput'),
          {
            type: 'object',
            properties: {
              id: { type: 'string' },
              createdBy: { type: 'string', description: 'id of the user who added the movie' },
              averageRating: { type: 'number', example: 8.5 },
              reviewCount: { type: 'integer', example: 2 },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
      ReviewInput: {
        type: 'object',
        required: ['rating', 'text'],
        properties: {
          rating: { type: 'integer', minimum: 1, maximum: 10, example: 9 },
          text: { type: 'string', example: 'Loved it' },
        },
      },
      Review: {
        allOf: [
          ref('ReviewInput'),
          {
            type: 'object',
            properties: {
              id: { type: 'string' },
              movie: { type: 'string', description: 'id of the movie' },
              createdBy: { type: 'string', description: 'id of the user who wrote the review' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
    },
  },
  paths: {
    '/auth/signup': {
      post: {
        tags: ['Auth'],
        summary: 'Create an account (always a regular, non-admin user)',
        requestBody: { required: true, ...json(ref('SignupInput')) },
        responses: {
          201: { description: 'Created', ...json(ref('AuthResult')) },
          400: errors.badRequest,
          409: errorResponse('Email or username already exists'),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and get a JWT',
        requestBody: { required: true, ...json(ref('LoginInput')) },
        responses: {
          200: { description: 'OK', ...json(ref('AuthResult')) },
          400: errors.badRequest,
          401: errorResponse('Wrong email or password'),
        },
      },
    },
    '/auth/current-user': {
      get: {
        tags: ['Auth'],
        summary: 'The logged-in user',
        security: auth,
        responses: {
          200: { description: 'OK', ...json({ type: 'object', properties: { user: ref('User') } }) },
          401: errors.unauthorized,
        },
      },
    },
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'All users (admin only)',
        security: auth,
        responses: {
          200: {
            description: 'OK',
            ...json({ type: 'object', properties: { users: { type: 'array', items: ref('User') } } }),
          },
          401: errors.unauthorized,
          403: errors.forbidden,
        },
      },
    },
    '/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'A user by id (admin only)',
        security: auth,
        parameters: [idParam()],
        responses: {
          200: { description: 'OK', ...json({ type: 'object', properties: { user: ref('User') } }) },
          400: errors.badRequest,
          401: errors.unauthorized,
          403: errors.forbidden,
          404: errors.notFound,
        },
      },
      delete: {
        tags: ['Users'],
        summary: 'Delete a user (admin only, not yourself)',
        security: auth,
        parameters: [idParam()],
        responses: {
          204: { description: 'Deleted' },
          400: errors.badRequest,
          401: errors.unauthorized,
          403: errors.forbidden,
          404: errors.notFound,
        },
      },
    },
    '/users/{id}/admin': {
      patch: {
        tags: ['Users'],
        summary: 'Make a user admin or a regular user (admin only, not yourself)',
        security: auth,
        parameters: [idParam()],
        requestBody: {
          required: true,
          ...json({
            type: 'object',
            required: ['isAdmin'],
            properties: { isAdmin: { type: 'boolean', example: true } },
          }),
        },
        responses: {
          200: { description: 'OK', ...json({ type: 'object', properties: { user: ref('User') } }) },
          400: errors.badRequest,
          401: errors.unauthorized,
          403: errors.forbidden,
          404: errors.notFound,
        },
      },
    },
    '/movies': {
      get: {
        tags: ['Movies'],
        summary: 'List and search movies',
        parameters: [
          { name: 'search', in: 'query', description: 'Part of the title', schema: { type: 'string' } },
          { name: 'genre', in: 'query', schema: { type: 'string' } },
          { name: 'director', in: 'query', description: 'Part of the name', schema: { type: 'string' } },
          { name: 'actor', in: 'query', description: 'Part of the name', schema: { type: 'string' } },
          { name: 'yearFrom', in: 'query', schema: { type: 'integer' } },
          { name: 'yearTo', in: 'query', schema: { type: 'integer' } },
        ],
        responses: {
          200: {
            description: 'OK',
            ...json({ type: 'object', properties: { movies: { type: 'array', items: ref('Movie') } } }),
          },
          400: errors.badRequest,
        },
      },
      post: {
        tags: ['Movies'],
        summary: 'Add a movie',
        security: auth,
        requestBody: { required: true, ...json(ref('MovieInput')) },
        responses: {
          201: { description: 'Created', ...json({ type: 'object', properties: { movie: ref('Movie') } }) },
          400: errors.badRequest,
          401: errors.unauthorized,
        },
      },
    },
    '/movies/{id}': {
      get: {
        tags: ['Movies'],
        summary: 'Movie details, incl. average rating and number of reviews',
        parameters: [idParam()],
        responses: {
          200: { description: 'OK', ...json({ type: 'object', properties: { movie: ref('Movie') } }) },
          400: errors.badRequest,
          404: errors.notFound,
        },
      },
      patch: {
        tags: ['Movies'],
        summary: 'Edit a movie (creator or admin)',
        security: auth,
        parameters: [idParam()],
        requestBody: { required: true, ...json(ref('MovieInput')) },
        responses: {
          200: { description: 'OK', ...json({ type: 'object', properties: { movie: ref('Movie') } }) },
          400: errors.badRequest,
          401: errors.unauthorized,
          403: errors.forbidden,
          404: errors.notFound,
        },
      },
      delete: {
        tags: ['Movies'],
        summary: 'Delete a movie and its reviews (creator or admin)',
        security: auth,
        parameters: [idParam()],
        responses: {
          204: { description: 'Deleted' },
          400: errors.badRequest,
          401: errors.unauthorized,
          403: errors.forbidden,
          404: errors.notFound,
        },
      },
    },
    '/movies/{movieId}/reviews': {
      get: {
        tags: ['Reviews'],
        summary: "A movie's reviews",
        parameters: [idParam('movieId', 'Movie id')],
        responses: {
          200: {
            description: 'OK',
            ...json({ type: 'object', properties: { reviews: { type: 'array', items: ref('Review') } } }),
          },
          400: errors.badRequest,
          404: errors.notFound,
        },
      },
      post: {
        tags: ['Reviews'],
        summary: 'Review a movie',
        security: auth,
        parameters: [idParam('movieId', 'Movie id')],
        requestBody: { required: true, ...json(ref('ReviewInput')) },
        responses: {
          201: { description: 'Created', ...json({ type: 'object', properties: { review: ref('Review') } }) },
          400: errors.badRequest,
          401: errors.unauthorized,
          404: errors.notFound,
        },
      },
    },
    '/reviews/{id}': {
      get: {
        tags: ['Reviews'],
        summary: 'A review by id',
        parameters: [idParam()],
        responses: {
          200: { description: 'OK', ...json({ type: 'object', properties: { review: ref('Review') } }) },
          400: errors.badRequest,
          404: errors.notFound,
        },
      },
      patch: {
        tags: ['Reviews'],
        summary: 'Edit a review (creator or admin)',
        security: auth,
        parameters: [idParam()],
        requestBody: { required: true, ...json(ref('ReviewInput')) },
        responses: {
          200: { description: 'OK', ...json({ type: 'object', properties: { review: ref('Review') } }) },
          400: errors.badRequest,
          401: errors.unauthorized,
          403: errors.forbidden,
          404: errors.notFound,
        },
      },
      delete: {
        tags: ['Reviews'],
        summary: 'Delete a review (creator or admin)',
        security: auth,
        parameters: [idParam()],
        responses: {
          204: { description: 'Deleted' },
          400: errors.badRequest,
          401: errors.unauthorized,
          403: errors.forbidden,
          404: errors.notFound,
        },
      },
    },
  },
};
