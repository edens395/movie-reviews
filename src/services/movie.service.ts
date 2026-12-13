import { QueryFilter } from 'mongoose';
import { IMovie, Movie, MovieDocument } from '../models/Movie';
import { AppError } from '../utils/AppError';
import { escapeRegex } from '../utils/escapeRegex';
import { Actor, assertOwnerOrAdmin } from '../utils/permissions';
import { CreateMovieInput, MovieQuery, UpdateMovieInput } from '../validators/movie';

const CREATOR_FIELDS = 'username';

const contains = (s: string) => new RegExp(escapeRegex(s), 'i');
const exact = (s: string) => new RegExp(`^${escapeRegex(s)}$`, 'i');

export function buildMovieFilter(q: Partial<MovieQuery>): QueryFilter<IMovie> {
  const filter: QueryFilter<IMovie> = {};
  if (q.search) filter.title = contains(q.search);
  if (q.genre) filter.genres = exact(q.genre);
  if (q.director) filter.director = contains(q.director);
  if (q.actor) filter.actors = contains(q.actor);
  if (q.yearFrom !== undefined || q.yearTo !== undefined) {
    filter.releaseYear = {
      ...(q.yearFrom !== undefined && { $gte: q.yearFrom }),
      ...(q.yearTo !== undefined && { $lte: q.yearTo }),
    };
  }
  return filter;
}

export async function listMovies(q: MovieQuery) {
  const filter = buildMovieFilter(q);
  const [data, total] = await Promise.all([
    Movie.find(filter)
      .sort(`${q.sort} _id`)
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .populate('createdBy', CREATOR_FIELDS),
    Movie.countDocuments(filter),
  ]);
  return {
    data,
    pagination: { page: q.page, limit: q.limit, total, pages: Math.ceil(total / q.limit) },
  };
}

export async function getMovie(id: string): Promise<MovieDocument> {
  const movie = await Movie.findById(id).populate('createdBy', CREATOR_FIELDS);
  if (!movie) throw AppError.notFound('Movie not found');
  return movie;
}

async function findOwnedMovie(actor: Actor, id: string): Promise<MovieDocument> {
  const movie = await Movie.findById(id);
  if (!movie) throw AppError.notFound('Movie not found');
  assertOwnerOrAdmin(actor, movie.createdBy);
  return movie;
}

export async function createMovie(actor: Actor, input: CreateMovieInput) {
  const movie = await Movie.create({ ...input, createdBy: actor.id });
  return movie.populate('createdBy', CREATOR_FIELDS);
}

export async function updateMovie(actor: Actor, id: string, input: UpdateMovieInput) {
  const movie = await findOwnedMovie(actor, id);
  movie.set(input);
  await movie.save();
  return movie.populate('createdBy', CREATOR_FIELDS);
}

export async function deleteMovie(actor: Actor, id: string): Promise<void> {
  const movie = await findOwnedMovie(actor, id);
  // reviews of the movie are removed together with it once the Review model exists (#9-#10)
  await movie.deleteOne();
}
