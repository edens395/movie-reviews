import { readEnv } from '../../src/config/env';

describe('readEnv', () => {
  it('reads JWT_SECRET from the given variables', () => {
    expect(readEnv({ JWT_SECRET: 'from-env' }).jwtSecret).toBe('from-env');
  });

  it('throws when JWT_SECRET is missing', () => {
    expect(() => readEnv({})).toThrow(/JWT_SECRET/);
  });

  it('throws when JWT_SECRET is empty', () => {
    expect(() => readEnv({ JWT_SECRET: '' })).toThrow(/JWT_SECRET/);
  });
});
