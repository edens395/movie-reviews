import { RequestHandler } from 'express';
import * as reviewService from '../services/review.service';

export const createReview: RequestHandler = async (req, res) => {
  const review = await reviewService.createReview(req.user!, req.params.movieId as string, req.body);
  res.status(201).json({ review });
};

export const getMovieReviews: RequestHandler = async (req, res) => {
  res.json({ reviews: await reviewService.getMovieReviews(req.params.movieId as string) });
};

export const getReviewById: RequestHandler = async (req, res) => {
  res.json({ review: await reviewService.getReviewById(req.params.id as string) });
};

export const updateReview: RequestHandler = async (req, res) => {
  const review = await reviewService.updateReview(req.user!, req.params.id as string, req.body);
  res.json({ review });
};

export const deleteReview: RequestHandler = async (req, res) => {
  await reviewService.deleteReview(req.user!, req.params.id as string);
  res.status(204).send();
};
