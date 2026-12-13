import { QueryFilter } from 'mongoose';
import { IMovie, Movie, MovieDocument } from '../models/Movie';
import { AppError } from '../utils/AppError';
import { escapeRegex } from '../utils/escapeRegex';
import { CurrentUser, assertCreatorOrAdmin } from '../utils/permissions';
import { CreateMovieInput, MovieQuery, UpdateMovieInput } from '../validators/movie';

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

export async function searchMovies(q: MovieQuery): Promise<MovieDocument[]> {
  return Movie.find(buildMovieFilter(q)).sort({ title: 1 });
}

export async function getMovieById(id: string): Promise<MovieDocument> {
  const movie = await Movie.findById(id);
  if (!movie) throw AppError.notFound('Movie not found');
  return movie;
}

/** Finds the movie and checks that the current user created it or is an admin. */
async function findMovieAndCheckPermission(currentUser: CurrentUser, id: string): Promise<MovieDocument> {
  const movie = await Movie.findById(id);
  if (!movie) throw AppError.notFound('Movie not found');
  assertCreatorOrAdmin(currentUser, movie.createdBy);
  return movie;
}

export async function createMovie(currentUser: CurrentUser, input: CreateMovieInput) {
  return Movie.create({ ...input, createdBy: currentUser.id });
}

export async function updateMovie(currentUser: CurrentUser, id: string, input: UpdateMovieInput) {
  const movie = await findMovieAndCheckPermission(currentUser, id);
  movie.set(input);
  return movie.save();
}

export async function deleteMovie(currentUser: CurrentUser, id: string): Promise<void> {
  const movie = await findMovieAndCheckPermission(currentUser, id);
  // reviews of the movie are removed together with it once the Review model exists (#9-#10)
  await movie.deleteOne();
}
