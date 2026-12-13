import { Types } from 'mongoose';
import { Movie } from '../../src/models/Movie';

export const movieInput = (overrides: Record<string, unknown> = {}) => ({
  title: 'Inception',
  releaseYear: 2010,
  genres: ['Sci-Fi', 'Action'],
  director: 'Christopher Nolan',
  actors: ['Leonardo DiCaprio', 'Elliot Page'],
  description: 'A thief who steals corporate secrets through dream-sharing technology.',
  ...overrides,
});

export async function createMovie(createdBy: Types.ObjectId | string, overrides = {}) {
  return Movie.create({ ...movieInput(overrides), createdBy });
}
