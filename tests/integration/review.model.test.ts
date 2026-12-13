import { Types } from 'mongoose';
import { Review } from '../../src/models/Review';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';

describe('Review model', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  const base = { movie: new Types.ObjectId(), createdBy: new Types.ObjectId(), rating: 7, text: 'Nice' };

  it('saves a valid review', async () => {
    const review = await Review.create(base);
    expect(review.rating).toBe(7);
    expect(JSON.parse(JSON.stringify(review))).not.toHaveProperty('_id');
  });

  it('requires movie, createdBy, rating and text', async () => {
    await expect(Review.create({})).rejects.toThrow(/movie|createdBy|rating|text/);
  });

  it.each([0, 11, 6.5])('rejects rating %p', async (rating) => {
    await expect(Review.create({ ...base, rating })).rejects.toThrow();
  });
});
