import { Request, Response } from 'express';
import { z } from 'zod';
import { validate } from '../../src/middlewares/validate';
import { AppError } from '../../src/utils/AppError';
import { idParams } from '../../src/validators/common';

function call(schemas: Parameters<typeof validate>[0], req: Partial<Request>) {
  const next = jest.fn();
  const res = { locals: {} } as Response;
  const fullReq = { body: {}, params: {}, query: {}, ...req } as Request;
  validate(schemas)(fullReq, res, next);
  return { next, req: fullReq, res };
}

describe('validate middleware', () => {
  const body = z.object({ title: z.string().min(1), year: z.number().int() });

  it('calls next() without error for valid input', () => {
    const { next } = call({ body }, { body: { title: 'Heat', year: 1995 } });
    expect(next).toHaveBeenCalledWith();
  });

  it('strips unknown body fields', () => {
    const { req } = call({ body }, { body: { title: 'Heat', year: 1995, hack: true } });
    expect(req.body).toEqual({ title: 'Heat', year: 1995 });
  });

  it('passes a 400 AppError listing every invalid field', () => {
    const { next } = call({ body }, { body: { year: 'x' } });
    const err = next.mock.calls[0][0] as AppError;
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(400);
    expect((err.details as { path: string }[]).map((d) => d.path).sort()).toEqual([
      'title',
      'year',
    ]);
  });

  it('rejects an invalid ObjectId param', () => {
    const { next } = call({ params: idParams }, { params: { id: 'not-an-id' } });
    expect(next.mock.calls[0][0]).toBeInstanceOf(AppError);
  });

  it('coerces query values and stores them on res.locals.query', () => {
    const query = z.object({ page: z.coerce.number().int() });
    const { res, next } = call({ query }, { query: { page: '2' } as never });
    expect(next).toHaveBeenCalledWith();
    expect(res.locals.query).toEqual({ page: 2 });
  });

  it('accepts a valid ObjectId param', () => {
    const { next } = call({ params: idParams }, { params: { id: '507f1f77bcf86cd799439011' } });
    expect(next).toHaveBeenCalledWith();
  });
});
