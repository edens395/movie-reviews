import { Types } from 'mongoose';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { api, createUserWithToken } from '../helpers/auth';
import { createMovie, movieInput } from '../helpers/movies';
import { Movie } from '../../src/models/Movie';

describe('Movies API', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  describe('POST /movies', () => {
    it('creates a movie and stores the creator', async () => {
      const { user, auth } = await createUserWithToken();
      const res = await api().post('/movies').set(auth).send(movieInput());
      expect(res.status).toBe(201);
      expect(res.body.movie).toMatchObject({
        title: 'Inception',
        releaseYear: 2010,
        averageRating: 0,
        reviewCount: 0,
      });
      expect(res.body.movie.createdBy).toBe(user.id);
    });

    it('returns 401 without a token', async () => {
      expect((await api().post('/movies').send(movieInput())).status).toBe(401);
    });

    it('returns 400 for invalid data', async () => {
      const { auth } = await createUserWithToken();
      const res = await api().post('/movies').set(auth).send({ title: '' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /movies/:id', () => {
    it('is public and returns details incl. review count and rating', async () => {
      const { user } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api().get(`/movies/${movie.id}`);
      expect(res.status).toBe(200);
      expect(res.body.movie).toMatchObject({
        id: movie.id,
        title: 'Inception',
        reviewCount: 0,
        averageRating: 0,
        createdBy: user.id,
      });
    });

    it('returns 404 for a missing movie and 400 for an invalid id', async () => {
      expect((await api().get(`/movies/${new Types.ObjectId()}`)).status).toBe(404);
      expect((await api().get('/movies/nope')).status).toBe(400);
    });
  });

  describe('PATCH /movies/:id', () => {
    it('lets the creator update the movie', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api()
        .patch(`/movies/${movie.id}`)
        .set(auth)
        .send({ description: 'Updated', genres: ['Thriller'] });
      expect(res.status).toBe(200);
      expect(res.body.movie.description).toBe('Updated');
      expect(res.body.movie.genres).toEqual(['Thriller']);
    });

    it('lets an admin update any movie', async () => {
      const creator = await createUserWithToken();
      const admin = await createUserWithToken({ isAdmin: true });
      const movie = await createMovie(creator.user.id);
      const res = await api().patch(`/movies/${movie.id}`).set(admin.auth).send({ title: 'X' });
      expect(res.status).toBe(200);
    });

    it('returns 403 for another user', async () => {
      const creator = await createUserWithToken();
      const other = await createUserWithToken();
      const movie = await createMovie(creator.user.id);
      const res = await api().patch(`/movies/${movie.id}`).set(other.auth).send({ title: 'X' });
      expect(res.status).toBe(403);
    });

    it('ignores attempts to change createdBy or rating fields', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api()
        .patch(`/movies/${movie.id}`)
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
        .patch(`/movies/${new Types.ObjectId()}`)
        .set(auth)
        .send({ title: 'X' });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /movies/:id', () => {
    it('lets the creator delete the movie', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      expect((await api().delete(`/movies/${movie.id}`).set(auth)).status).toBe(204);
      expect(await Movie.findById(movie.id)).toBeNull();
    });

    it('lets an admin delete any movie', async () => {
      const creator = await createUserWithToken();
      const admin = await createUserWithToken({ isAdmin: true });
      const movie = await createMovie(creator.user.id);
      expect((await api().delete(`/movies/${movie.id}`).set(admin.auth)).status).toBe(204);
    });

    it('returns 403 for another user and 401 without a token', async () => {
      const creator = await createUserWithToken();
      const other = await createUserWithToken();
      const movie = await createMovie(creator.user.id);
      expect((await api().delete(`/movies/${movie.id}`).set(other.auth)).status).toBe(403);
      expect((await api().delete(`/movies/${movie.id}`)).status).toBe(401);
    });
  });

  describe('GET /movies (list, search, filter)', () => {
    beforeEach(async () => {
      const creatorId = new Types.ObjectId();
      await Movie.create([
        { ...movieInput(), createdBy: creatorId },
        {
          ...movieInput({
            title: 'The Dark Knight',
            releaseYear: 2008,
            genres: ['Action', 'Crime'],
            actors: ['Christian Bale', 'Heath Ledger'],
          }),
          createdBy: creatorId,
        },
        {
          ...movieInput({
            title: 'Pulp Fiction',
            releaseYear: 1994,
            genres: ['Crime', 'Drama'],
            director: 'Quentin Tarantino',
            actors: ['John Travolta', 'Uma Thurman'],
          }),
          createdBy: creatorId,
        },
      ]);
    });

    const titles = (res: { body: { movies: { title: string }[] } }) =>
      res.body.movies.map((m) => m.title);

    it('is public and lists all movies by title', async () => {
      const res = await api().get('/movies');
      expect(res.status).toBe(200);
      expect(titles(res)).toEqual(['Inception', 'Pulp Fiction', 'The Dark Knight']);
    });

    it('searches by partial, case-insensitive title', async () => {
      expect(titles(await api().get('/movies?search=dark'))).toEqual(['The Dark Knight']);
    });

    it('treats regex characters in search as plain text', async () => {
      const res = await api().get('/movies?search=.*');
      expect(res.status).toBe(200);
      expect(res.body.movies).toHaveLength(0);
    });

    it('filters by genre (case-insensitive)', async () => {
      const res = await api().get('/movies?genre=crime');
      expect(titles(res)).toEqual(['Pulp Fiction', 'The Dark Knight']);
    });

    it('filters by director and actor', async () => {
      expect(titles(await api().get('/movies?director=tarantino'))).toEqual(['Pulp Fiction']);
      expect(titles(await api().get('/movies?actor=ledger'))).toEqual(['The Dark Knight']);
    });

    it('filters by release year range', async () => {
      const res = await api().get('/movies?yearFrom=2000&yearTo=2009');
      expect(titles(res)).toEqual(['The Dark Knight']);
    });

    it('combines filters', async () => {
      const res = await api().get('/movies?director=nolan&genre=action&yearFrom=2009');
      expect(titles(res)).toEqual(['Inception']);
    });

    it('returns 400 for invalid query params', async () => {
      expect((await api().get('/movies?yearFrom=abc')).status).toBe(400);
      expect((await api().get('/movies?yearFrom=2010&yearTo=2000')).status).toBe(400);
    });
  });
});
