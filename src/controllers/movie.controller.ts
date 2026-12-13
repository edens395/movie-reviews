import { RequestHandler } from 'express';
import * as movieService from '../services/movie.service';

export const list: RequestHandler = async (_req, res) => {
  res.json({ movies: await movieService.listMovies(res.locals.query) });
};

export const getOne: RequestHandler = async (req, res) => {
  res.json({ movie: await movieService.getMovie(req.params.id as string) });
};

export const create: RequestHandler = async (req, res) => {
  res.status(201).json({ movie: await movieService.createMovie(req.user!, req.body) });
};

export const update: RequestHandler = async (req, res) => {
  res.json({ movie: await movieService.updateMovie(req.user!, req.params.id as string, req.body) });
};

export const remove: RequestHandler = async (req, res) => {
  await movieService.deleteMovie(req.user!, req.params.id as string);
  res.status(204).send();
};
