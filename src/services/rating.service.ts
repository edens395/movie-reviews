import { Types } from 'mongoose';
import { Movie } from '../models/Movie';
import { Review } from '../models/Review';

/** Average rating (rounded to one decimal) and number of reviews. */
export function calculateRating(ratings: number[]) {
  const reviewCount = ratings.length;
  if (reviewCount === 0) return { averageRating: 0, reviewCount: 0 };
  const sum = ratings.reduce((total, rating) => total + rating, 0);
  return { averageRating: Math.round((sum / reviewCount) * 10) / 10, reviewCount };
}

/** Recalculates the movie's averageRating and reviewCount from its reviews. */
export async function updateMovieRating(movieId: Types.ObjectId | string): Promise<void> {
  const reviews = await Review.find({ movie: movieId }).select('rating');
  const rating = calculateRating(reviews.map((review) => review.rating));
  await Movie.updateOne({ _id: movieId }, rating);
}
