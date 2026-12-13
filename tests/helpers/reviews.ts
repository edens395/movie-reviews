import { Types } from 'mongoose';
import { Review } from '../../src/models/Review';

export async function createReview(
  movieId: Types.ObjectId | string,
  createdBy: Types.ObjectId | string,
  rating = 8,
  text = 'Great movie',
) {
  return Review.create({ movie: movieId, createdBy, rating, text });
}
