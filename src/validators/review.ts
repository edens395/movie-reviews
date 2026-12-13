import { z } from 'zod';
import { objectId } from './common';

const reviewFields = {
  rating: z.number().int().min(1).max(10),
  text: z.string().trim().min(1).max(2000),
};

// unknown keys (movie, createdBy, ...) are stripped by Zod
export const createReviewBody = z.object(reviewFields);

export const updateReviewBody = z
  .object(reviewFields)
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: 'Provide at least one field to update' });

export const movieIdParams = z.object({ movieId: objectId });

export type CreateReviewInput = z.infer<typeof createReviewBody>;
export type UpdateReviewInput = z.infer<typeof updateReviewBody>;
