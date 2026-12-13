import { Review, ReviewDocument } from '../models/Review';
import { AppError } from '../utils/AppError';
import { CurrentUser, assertCreatorOrAdmin } from '../utils/permissions';
import { CreateReviewInput, UpdateReviewInput } from '../validators/review';
import { getMovieById } from './movie.service';
import { updateMovieRating } from './rating.service';

export async function createReview(currentUser: CurrentUser, movieId: string, input: CreateReviewInput) {
  await getMovieById(movieId); // 404 if the movie does not exist
  const review = await Review.create({ ...input, movie: movieId, createdBy: currentUser.id });
  await updateMovieRating(movieId);
  return review;
}

export async function getMovieReviews(movieId: string): Promise<ReviewDocument[]> {
  await getMovieById(movieId);
  return Review.find({ movie: movieId }).sort({ createdAt: -1 });
}

export async function getReviewById(id: string): Promise<ReviewDocument> {
  const review = await Review.findById(id);
  if (!review) throw AppError.notFound('Review not found');
  return review;
}

/** Finds the review and checks that the current user created it or is an admin. */
async function findReviewAndCheckPermission(currentUser: CurrentUser, id: string) {
  const review = await getReviewById(id);
  assertCreatorOrAdmin(currentUser, review.createdBy);
  return review;
}

export async function updateReview(currentUser: CurrentUser, id: string, input: UpdateReviewInput) {
  const review = await findReviewAndCheckPermission(currentUser, id);
  review.set(input);
  await review.save();
  await updateMovieRating(review.movie);
  return review;
}

export async function deleteReview(currentUser: CurrentUser, id: string): Promise<void> {
  const review = await findReviewAndCheckPermission(currentUser, id);
  await review.deleteOne();
  await updateMovieRating(review.movie);
}
