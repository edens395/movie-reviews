import { z } from 'zod';
import { MIN_YEAR, maxYear } from '../models/Movie';
import { paginationQuery } from './common';

const name = z.string().trim().min(1).max(100);

const movieFields = {
  title: z.string().trim().min(1).max(200),
  releaseYear: z
    .number()
    .int()
    .min(MIN_YEAR)
    .refine((y) => y <= maxYear(), { message: 'Release year is too far in the future' }),
  genres: z.array(z.string().trim().min(1).max(50)).min(1).max(10),
  director: name,
  actors: z.array(name).max(50).default([]),
  description: z.string().trim().max(2000).optional(),
};

// unknown keys (createdBy, averageRating, reviewCount, ...) are stripped by Zod
export const createMovieBody = z.object(movieFields);

export const updateMovieBody = z
  .object({ ...movieFields, actors: movieFields.actors.unwrap() })
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: 'Provide at least one field to update' });

export const MOVIE_SORTS = [
  'title',
  '-title',
  'releaseYear',
  '-releaseYear',
  'averageRating',
  '-averageRating',
  'reviewCount',
  '-reviewCount',
  'createdAt',
  '-createdAt',
] as const;

const year = z.coerce.number().int().min(MIN_YEAR);

export const movieQuery = paginationQuery
  .extend({
    search: z.string().trim().min(1).max(100).optional(),
    genre: z.string().trim().min(1).max(50).optional(),
    director: z.string().trim().min(1).max(100).optional(),
    actor: z.string().trim().min(1).max(100).optional(),
    yearFrom: year.optional(),
    yearTo: year.optional(),
    sort: z.enum(MOVIE_SORTS).default('-createdAt'),
  })
  .refine((q) => q.yearFrom === undefined || q.yearTo === undefined || q.yearFrom <= q.yearTo, {
    message: 'yearFrom must be less than or equal to yearTo',
    path: ['yearFrom'],
  });

export type CreateMovieInput = z.infer<typeof createMovieBody>;
export type UpdateMovieInput = z.infer<typeof updateMovieBody>;
export type MovieQuery = z.infer<typeof movieQuery>;
