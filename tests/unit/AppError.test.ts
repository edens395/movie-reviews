import { AppError } from '../../src/utils/AppError';

describe('AppError', () => {
  it.each([
    ['badRequest', 400],
    ['unauthorized', 401],
    ['forbidden', 403],
    ['notFound', 404],
    ['conflict', 409],
  ] as const)('%s() has status %i', (factory, status) => {
    const err = AppError[factory]();
    expect(err).toBeInstanceOf(AppError);
    expect(err).toBeInstanceOf(Error);
    expect(err.statusCode).toBe(status);
    expect(err.message).toEqual(expect.any(String));
  });

  it('keeps custom message and details', () => {
    const err = AppError.badRequest('Nope', [{ path: 'title', message: 'Required' }]);
    expect(err.message).toBe('Nope');
    expect(err.details).toEqual([{ path: 'title', message: 'Required' }]);
  });
});
