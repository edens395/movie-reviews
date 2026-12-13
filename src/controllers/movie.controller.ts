import { RequestHandler } from 'express';
import * as movieService from '../services/movie.service';

/** Lists movies, filtered by the optional search params. */
export const searchMovies: RequestHandler = async (_req, res) => {
  res.json({ movies: await movieService.searchMovies(res.locals.query) });
};

export const getMovieById: RequestHandler = async (req, res) => {
  res.json({ movie: await movieService.getMovieById(req.params.id as string) });
};

export const createMovie: RequestHandler = async (req, res) => {
  res.status(201).json({ movie: await movieService.createMovie(req.user!, req.body) });
};

export const updateMovie: RequestHandler = async (req, res) => {
  res.json({ movie: await movieService.updateMovie(req.user!, req.params.id as string, req.body) });
};

export const deleteMovie: RequestHandler = async (req, res) => {
  await movieService.deleteMovie(req.user!, req.params.id as string);
  res.status(204).send();
};
