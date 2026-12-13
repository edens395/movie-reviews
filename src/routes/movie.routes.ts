import { Router } from 'express';
import * as movies from '../controllers/movie.controller';
import { authenticate } from '../middlewares/auth';
import { validate } from '../middlewares/validate';
import { idParams } from '../validators/common';
import { createMovieBody, movieQuery, updateMovieBody } from '../validators/movie';

const router = Router();

// public
router.get('/', validate({ query: movieQuery }), movies.list);
router.get('/:id', validate({ params: idParams }), movies.getOne);

// logged in; update/delete only by the creator or an admin
router.post('/', authenticate, validate({ body: createMovieBody }), movies.create);
router.patch(
  '/:id',
  authenticate,
  validate({ params: idParams, body: updateMovieBody }),
  movies.update,
);
router.delete('/:id', authenticate, validate({ params: idParams }), movies.remove);

export default router;
