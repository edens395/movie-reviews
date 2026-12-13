import { Types } from 'mongoose';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { api, createUserWithToken } from '../helpers/auth';
import { createMovie } from '../helpers/movies';
import { createReview } from '../helpers/reviews';
import { Movie } from '../../src/models/Movie';
import { Review } from '../../src/models/Review';

describe('Reviews API', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  const ratingOf = async (movieId: string) => {
    const res = await api().get(`/movies/${movieId}`);
    return { averageRating: res.body.movie.averageRating, reviewCount: res.body.movie.reviewCount };
  };

  describe('POST /movies/:movieId/reviews', () => {
    it('creates a review for the movie and stores the creator', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api()
        .post(`/movies/${movie.id}/reviews`)
        .set(auth)
        .send({ rating: 9, text: 'Loved it' });
      expect(res.status).toBe(201);
      expect(res.body.review).toMatchObject({
        movie: movie.id,
        createdBy: user.id,
        rating: 9,
        text: 'Loved it',
      });
    });

    it('updates the movie average rating and review count', async () => {
      const a = await createUserWithToken();
      const b = await createUserWithToken();
      const movie = await createMovie(a.user.id);
      await api().post(`/movies/${movie.id}/reviews`).set(a.auth).send({ rating: 8, text: 'Good' });
      await api().post(`/movies/${movie.id}/reviews`).set(b.auth).send({ rating: 5, text: 'Meh' });
      expect(await ratingOf(movie.id)).toEqual({ averageRating: 6.5, reviewCount: 2 });
    });

    it('returns 401 without a token', async () => {
      const movie = await createMovie(new Types.ObjectId());
      const res = await api().post(`/movies/${movie.id}/reviews`).send({ rating: 5, text: 'x' });
      expect(res.status).toBe(401);
    });

    it('returns 404 when the movie does not exist', async () => {
      const { auth } = await createUserWithToken();
      const res = await api()
        .post(`/movies/${new Types.ObjectId()}/reviews`)
        .set(auth)
        .send({ rating: 5, text: 'x' });
      expect(res.status).toBe(404);
    });

    it('returns 400 for an invalid rating', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const res = await api()
        .post(`/movies/${movie.id}/reviews`)
        .set(auth)
        .send({ rating: 11, text: 'x' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /movies/:movieId/reviews', () => {
    it('is public and returns only the reviews of that movie', async () => {
      const { user } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const other = await createMovie(user.id, { title: 'Other' });
      await createReview(movie.id, user.id, 7);
      await createReview(movie.id, user.id, 9);
      await createReview(other.id, user.id, 1);
      const res = await api().get(`/movies/${movie.id}/reviews`);
      expect(res.status).toBe(200);
      expect(res.body.reviews).toHaveLength(2);
      expect(res.body.reviews.every((r: { movie: string }) => r.movie === movie.id)).toBe(true);
    });

    it('returns 404 when the movie does not exist', async () => {
      expect((await api().get(`/movies/${new Types.ObjectId()}/reviews`)).status).toBe(404);
    });
  });

  describe('GET /reviews/:id', () => {
    it('is public and returns the review', async () => {
      const { user } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const review = await createReview(movie.id, user.id);
      const res = await api().get(`/reviews/${review.id}`);
      expect(res.status).toBe(200);
      expect(res.body.review.id).toBe(review.id);
    });

    it('returns 404 for a missing review and 400 for an invalid id', async () => {
      expect((await api().get(`/reviews/${new Types.ObjectId()}`)).status).toBe(404);
      expect((await api().get('/reviews/nope')).status).toBe(400);
    });
  });

  describe('PATCH /reviews/:id', () => {
    it('lets the creator update the review and recalculates the rating', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const created = await api()
        .post(`/movies/${movie.id}/reviews`)
        .set(auth)
        .send({ rating: 4, text: 'Hmm' });
      const res = await api()
        .patch(`/reviews/${created.body.review.id}`)
        .set(auth)
        .send({ rating: 10, text: 'Changed my mind' });
      expect(res.status).toBe(200);
      expect(res.body.review).toMatchObject({ rating: 10, text: 'Changed my mind' });
      expect(await ratingOf(movie.id)).toEqual({ averageRating: 10, reviewCount: 1 });
    });

    it('lets an admin update any review', async () => {
      const creator = await createUserWithToken();
      const admin = await createUserWithToken({ isAdmin: true });
      const movie = await createMovie(creator.user.id);
      const review = await createReview(movie.id, creator.user.id);
      const res = await api().patch(`/reviews/${review.id}`).set(admin.auth).send({ text: 'Edited' });
      expect(res.status).toBe(200);
    });

    it('returns 403 for another user', async () => {
      const creator = await createUserWithToken();
      const other = await createUserWithToken();
      const movie = await createMovie(creator.user.id);
      const review = await createReview(movie.id, creator.user.id);
      const res = await api().patch(`/reviews/${review.id}`).set(other.auth).send({ text: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /reviews/:id', () => {
    it('lets the creator delete the review and recalculates the rating', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      await api().post(`/movies/${movie.id}/reviews`).set(auth).send({ rating: 2, text: 'Bad' });
      const keep = await api()
        .post(`/movies/${movie.id}/reviews`)
        .set(auth)
        .send({ rating: 8, text: 'Good' });
      const remove = await Review.findOne({ rating: 2 });
      expect((await api().delete(`/reviews/${remove!.id}`).set(auth)).status).toBe(204);
      expect(await Review.findById(keep.body.review.id)).not.toBeNull();
      expect(await ratingOf(movie.id)).toEqual({ averageRating: 8, reviewCount: 1 });
    });

    it('resets the rating to 0 when the last review is deleted', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      const created = await api()
        .post(`/movies/${movie.id}/reviews`)
        .set(auth)
        .send({ rating: 6, text: 'Ok' });
      await api().delete(`/reviews/${created.body.review.id}`).set(auth);
      expect(await ratingOf(movie.id)).toEqual({ averageRating: 0, reviewCount: 0 });
    });

    it('returns 403 for another user and 204 for an admin', async () => {
      const creator = await createUserWithToken();
      const other = await createUserWithToken();
      const admin = await createUserWithToken({ isAdmin: true });
      const movie = await createMovie(creator.user.id);
      const review = await createReview(movie.id, creator.user.id);
      expect((await api().delete(`/reviews/${review.id}`).set(other.auth)).status).toBe(403);
      expect((await api().delete(`/reviews/${review.id}`).set(admin.auth)).status).toBe(204);
    });
  });

  describe('deleting a movie', () => {
    it('also deletes its reviews', async () => {
      const { user, auth } = await createUserWithToken();
      const movie = await createMovie(user.id);
      await createReview(movie.id, user.id);
      await createReview(movie.id, user.id);
      expect((await api().delete(`/movies/${movie.id}`).set(auth)).status).toBe(204);
      expect(await Review.countDocuments({ movie: movie.id })).toBe(0);
      expect(await Movie.findById(movie.id)).toBeNull();
    });
  });
});
