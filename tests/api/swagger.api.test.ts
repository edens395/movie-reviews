import request from 'supertest';
import app from '../../src/app';
import { openApiSpec } from '../../src/docs/openapi';

describe('Swagger docs', () => {
  it('serves the Swagger UI at /api-docs', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('swagger-ui');
  });

  it('documents every route of the API', () => {
    const documented = Object.entries(openApiSpec.paths).flatMap(([path, ops]) =>
      Object.keys(ops).map((method) => `${method.toUpperCase()} ${path}`),
    );
    expect(documented.sort()).toEqual(
      [
        'POST /auth/signup',
        'POST /auth/login',
        'GET /auth/current-user',
        'GET /users',
        'GET /users/{id}',
        'DELETE /users/{id}',
        'PATCH /users/{id}/admin',
        'GET /movies',
        'POST /movies',
        'GET /movies/{id}',
        'PATCH /movies/{id}',
        'DELETE /movies/{id}',
        'GET /movies/{movieId}/reviews',
        'POST /movies/{movieId}/reviews',
        'GET /reviews/{id}',
        'PATCH /reviews/{id}',
        'DELETE /reviews/{id}',
      ].sort(),
    );
  });
});
