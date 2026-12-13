import { Types } from 'mongoose';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { api, createUserWithToken } from '../helpers/auth';
import { createMovie, movieInput } from '../helpers/movies';
import { Movie } from '../../src/models/Movie';

describe('Movies API', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  describe('POST /api/movies', () => {
    it('creates a movie and stores the creator', async () => {
      const { user, auth } = await createUserWithToken();
      const res = await api().post('/api/movies').set(auth).send(movieInput());
      expect(res.status).toBe(201);
      expect(res.body.movie).toMatchObject({
        title: 'Inception',
        releaseYear: 2010,
        averageRating: 0,
        reviewCount: 0,
      });
      expect(res.body.movie.createdBy).toEqual({ id: user.id, username: user.username });
    });

    it('returns 401 without a token', async () => {
      expect((await api().post('/api/movies').send(movieInput())).status).toBe(401);
    });

    it('returns 400 for invalid data', async () => {
      const { auth } = await createUserWithToken();
      const res = await api().post('/api/movies').set(auth).send({ title: '' });
      expect(res.status).toBe(400);
    });

    it('returns 409 for a duplicate title + year', async () => {
      const { auth } = await createUserWithToken();
      await api().post('/api/movies').set(auth).send(movieInput());
      const res = await api().post('/api/movies').set(auth).send(movieInput());
      expect(res.status).toBe(409);
    });
  });

  describe('GET /api/movies/:id', () => {
    it('is public and returns details incl. review count, rating and creator name', async () => {
      const { user } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api().get(`/api/movies/${movie.id}`);
      expect(res.status).toBe(200);
      expect(res.body.movie).toMatchObject({
        id: movie.id,
        title: 'Inception',
        reviewCount: 0,
        averageRating: 0,
        createdBy: { id: user.id, username: user.username },
      });
    });

    it('returns 404 for a missing movie and 400 for an invalid id', async () => {
      expect((await api().get(`/api/movies/${new Types.ObjectId()}`)).status).toBe(404);
      expect((await api().get('/api/movies/nope')).status).toBe(400);
    });
  });

  describe('PATCH /api/movies/:id', () => {
    it('lets the creator update the movie', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api()
        .patch(`/api/movies/${movie.id}`)
        .set(auth)
        .send({ description: 'Updated', genres: ['Thriller'] });
      expect(res.status).toBe(200);
      expect(res.body.movie.description).toBe('Updated');
      expect(res.body.movie.genres).toEqual(['Thriller']);
    });

    it('lets an admin update any movie', async () => {
      const owner = await createUserWithToken();
      const admin = await createUserWithToken('admin');
      const movie = await createMovie(owner.user.id);
      const res = await api().patch(`/api/movies/${movie.id}`).set(admin.auth).send({ title: 'X' });
      expect(res.status).toBe(200);
    });

    it('returns 403 for another user', async () => {
      const owner = await createUserWithToken();
      const other = await createUserWithToken();
      const movie = await createMovie(owner.user.id);
      const res = await api().patch(`/api/movies/${movie.id}`).set(other.auth).send({ title: 'X' });
      expect(res.status).toBe(403);
    });

    it('ignores attempts to change createdBy or rating fields', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api()
        .patch(`/api/movies/${movie.id}`)
        .set(auth)
        .send({ title: 'Ok', createdBy: new Types.ObjectId().toString(), averageRating: 10 });
      expect(res.status).toBe(200);
      const saved = await Movie.findById(movie.id);
      expect(saved!.createdBy.toString()).toBe(user.id);
      expect(saved!.averageRating).toBe(0);
    });

    it('returns 404 for a missing movie', async () => {
      const { auth } = await createUserWithToken();
      const res = await api()
        .patch(`/api/movies/${new Types.ObjectId()}`)
        .set(auth)
        .send({ title: 'X' });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/movies/:id', () => {
    it('lets the creator delete the movie', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      expect((await api().delete(`/api/movies/${movie.id}`).set(auth)).status).toBe(204);
      expect(await Movie.findById(movie.id)).toBeNull();
    });

    it('lets an admin delete any movie', async () => {
      const owner = await createUserWithToken();
      const admin = await createUserWithToken('admin');
      const movie = await createMovie(owner.user.id);
      expect((await api().delete(`/api/movies/${movie.id}`).set(admin.auth)).status).toBe(204);
    });

    it('returns 403 for another user and 401 without a token', async () => {
      const owner = await createUserWithToken();
      const other = await createUserWithToken();
      const movie = await createMovie(owner.user.id);
      expect((await api().delete(`/api/movies/${movie.id}`).set(other.auth)).status).toBe(403);
      expect((await api().delete(`/api/movies/${movie.id}`)).status).toBe(401);
    });
  });

  describe('GET /api/movies (list, search, filter, sort)', () => {
    beforeEach(async () => {
      const ownerId = new Types.ObjectId();
      await Movie.create([
        { ...movieInput(), createdBy: ownerId, averageRating: 8.8 },
        {
          ...movieInput({
            title: 'The Dark Knight',
            releaseYear: 2008,
            genres: ['Action', 'Crime'],
            actors: ['Christian Bale', 'Heath Ledger'],
          }),
          createdBy: ownerId,
          averageRating: 9.0,
        },
        {
          ...movieInput({
            title: 'Pulp Fiction',
            releaseYear: 1994,
            genres: ['Crime', 'Drama'],
            director: 'Quentin Tarantino',
            actors: ['John Travolta', 'Uma Thurman'],
          }),
          createdBy: ownerId,
          averageRating: 8.9,
        },
      ]);
    });

    const titles = (res: { body: { data: { title: string }[] } }) =>
      res.body.data.map((m) => m.title);

    it('is public and paginated', async () => {
      const res = await api().get('/api/movies?limit=2');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination).toEqual({ page: 1, limit: 2, total: 3, pages: 2 });
    });

    it('searches by partial, case-insensitive title', async () => {
      expect(titles(await api().get('/api/movies?search=dark'))).toEqual(['The Dark Knight']);
    });

    it('treats regex characters in search as plain text', async () => {
      const res = await api().get('/api/movies?search=.*');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
    });

    it('filters by genre (case-insensitive)', async () => {
      const res = await api().get('/api/movies?genre=crime&sort=title');
      expect(titles(res)).toEqual(['Pulp Fiction', 'The Dark Knight']);
    });

    it('filters by director and actor', async () => {
      expect(titles(await api().get('/api/movies?director=tarantino'))).toEqual(['Pulp Fiction']);
      expect(titles(await api().get('/api/movies?actor=ledger'))).toEqual(['The Dark Knight']);
    });

    it('filters by release year range', async () => {
      const res = await api().get('/api/movies?yearFrom=2000&yearTo=2009');
      expect(titles(res)).toEqual(['The Dark Knight']);
    });

    it('sorts by rating descending', async () => {
      const res = await api().get('/api/movies?sort=-averageRating');
      expect(titles(res)).toEqual(['The Dark Knight', 'Pulp Fiction', 'Inception']);
    });

    it('combines filters', async () => {
      const res = await api().get('/api/movies?director=nolan&genre=action&yearFrom=2009');
      expect(titles(res)).toEqual(['Inception']);
    });

    it('returns 400 for invalid query params', async () => {
      expect((await api().get('/api/movies?sort=hack')).status).toBe(400);
      expect((await api().get('/api/movies?limit=1000')).status).toBe(400);
    });
  });
});
