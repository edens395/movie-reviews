import { Router } from 'express';
import * as movies from '../controllers/movie.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { idParams } from '../validators/common';
import { createMovieBody, movieQuery, updateMovieBody } from '../validators/movie';
import { movieReviewRoutes } from './review.routes';

const router = Router();

// public
router.get('/', validate({ query: movieQuery }), movies.searchMovies);
router.get('/:id', validate({ params: idParams }), movies.getMovieById);

// logged in; update/delete only by the creator or an admin
router.post('/', authenticate, validate({ body: createMovieBody }), movies.createMovie);
router.patch(
  '/:id',
  authenticate,
  validate({ params: idParams, body: updateMovieBody }),
  movies.updateMovie,
);
router.delete('/:id', authenticate, validate({ params: idParams }), movies.deleteMovie);

router.use('/:movieId/reviews', movieReviewRoutes);

export default router;
