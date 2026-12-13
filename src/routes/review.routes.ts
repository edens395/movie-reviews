import { Router } from 'express';
import * as reviews from '../controllers/review.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { idParams } from '../validators/common';
import { createReviewBody, movieIdParams, updateReviewBody } from '../validators/review';

/** Routes under /movies/:movieId/reviews */
export const movieReviewRoutes = Router({ mergeParams: true });

movieReviewRoutes.get('/', validate({ params: movieIdParams }), reviews.getMovieReviews);
movieReviewRoutes.post(
  '/',
  authenticate,
  validate({ params: movieIdParams, body: createReviewBody }),
  reviews.createReview,
);

/** Routes under /reviews */
export const reviewRoutes = Router();

reviewRoutes.get('/:id', validate({ params: idParams }), reviews.getReviewById);
// update/delete only by the creator or an admin
reviewRoutes.patch(
  '/:id',
  authenticate,
  validate({ params: idParams, body: updateReviewBody }),
  reviews.updateReview,
);
reviewRoutes.delete('/:id', authenticate, validate({ params: idParams }), reviews.deleteReview);
