import { Request, Response } from 'express';
import { authenticate, authorize } from '../../src/middlewares/auth';
import { signToken } from '../../src/services/token.service';
import { AppError } from '../../src/utils/AppError';

const res = {} as Response;
const reqWith = (headers: Record<string, string | undefined>, user?: Request['user']) =>
  ({ headers, user }) as unknown as Request;

describe('authenticate', () => {
  it('sets req.user from a valid Bearer token', () => {
    const token = signToken({ id: '507f1f77bcf86cd799439011', role: 'admin' });
    const req = reqWith({ authorization: `Bearer ${token}` });
    const next = jest.fn();
    authenticate(req, res, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({ id: '507f1f77bcf86cd799439011', role: 'admin' });
  });

  it.each([{}, { authorization: 'Basic abc' }, { authorization: 'Bearer' }])(
    'returns 401 when the header is missing or malformed (%o)',
    (headers) => {
      const next = jest.fn();
      authenticate(reqWith(headers), res, next);
      const err = next.mock.calls[0][0] as AppError;
      expect(err.statusCode).toBe(401);
    },
  );

  it('returns 401 for an invalid token', () => {
    const next = jest.fn();
    authenticate(reqWith({ authorization: 'Bearer bad.token.here' }), res, next);
    expect((next.mock.calls[0][0] as AppError).statusCode).toBe(401);
  });
});

describe('authorize', () => {
  it('allows a user with a permitted role', () => {
    const next = jest.fn();
    authorize('admin')(reqWith({}, { id: '1', role: 'admin' }), res, next);
    expect(next).toHaveBeenCalledWith();
  });

  it('returns 403 for a user without the role', () => {
    const next = jest.fn();
    authorize('admin')(reqWith({}, { id: '1', role: 'user' }), res, next);
    expect((next.mock.calls[0][0] as AppError).statusCode).toBe(403);
  });

  it('returns 401 when there is no authenticated user', () => {
    const next = jest.fn();
    authorize('admin')(reqWith({}), res, next);
    expect((next.mock.calls[0][0] as AppError).statusCode).toBe(401);
  });
});
