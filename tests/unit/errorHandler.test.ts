import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { errorHandler } from '../../src/middlewares/errorHandler';
import { AppError } from '../../src/utils/AppError';

function run(err: unknown) {
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
  errorHandler(err, {} as Request, res, jest.fn() as NextFunction);
  const status = (res.status as jest.Mock).mock.calls[0][0];
  const body = (res.json as jest.Mock).mock.calls[0][0];
  return { status, body };
}

describe('errorHandler', () => {
  it('uses status and message of an AppError', () => {
    const { status, body } = run(AppError.notFound('Movie not found'));
    expect(status).toBe(404);
    expect(body).toEqual({ error: { status: 404, message: 'Movie not found' } });
  });

  it('includes details when present', () => {
    const { body } = run(AppError.badRequest('Validation failed', [{ path: 'x', message: 'Bad' }]));
    expect(body.error.details).toEqual([{ path: 'x', message: 'Bad' }]);
  });

  it('maps a Mongoose ValidationError to 400 with field details', () => {
    const err = new mongoose.Error.ValidationError();
    err.addError(
      'title',
      new mongoose.Error.ValidatorError({ path: 'title', message: 'Title is required' }),
    );
    const { status, body } = run(err);
    expect(status).toBe(400);
    expect(body.error.details).toEqual([{ path: 'title', message: 'Title is required' }]);
  });

  it('maps a Mongoose CastError to 400', () => {
    const { status } = run(new mongoose.Error.CastError('ObjectId', 'abc', '_id'));
    expect(status).toBe(400);
  });

  it('maps a duplicate key error to 409', () => {
    const { status } = run(Object.assign(new Error('dup'), { code: 11000 }));
    expect(status).toBe(409);
  });

  it('hides unknown errors behind a generic 500', () => {
    const { status, body } = run(new Error('secret internal detail'));
    expect(status).toBe(500);
    expect(body.error.message).toBe('Internal server error');
  });
});
