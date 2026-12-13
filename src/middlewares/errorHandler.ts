import { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';

export interface ErrorBody {
  error: { status: number; message: string; details?: unknown };
}

export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

function toAppError(err: unknown): AppError {
  if (err instanceof AppError) return err;

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
    return AppError.badRequest('Validation failed', details);
  }
  if (err instanceof mongoose.Error.CastError) {
    return AppError.badRequest(`Invalid value for ${err.path}`);
  }
  if (typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000) {
    return AppError.conflict('Duplicate value');
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return AppError.badRequest('Malformed JSON body');
  }
  return new AppError(500, 'Internal server error');
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const appError = toAppError(err);
  if (appError.statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error(err);
  }
  const body: ErrorBody = { error: { status: appError.statusCode, message: appError.message } };
  if (appError.details !== undefined) body.error.details = appError.details;
  res.status(appError.statusCode).json(body);
};
