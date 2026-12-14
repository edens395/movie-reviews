// Don't read the developer's real .env file in these tests
jest.mock('dotenv', () => ({ config: jest.fn() }));

describe('env config', () => {
  const original = process.env.JWT_SECRET;
  afterEach(() => {
    process.env.JWT_SECRET = original;
    jest.resetModules();
  });

  it('reads JWT_SECRET from the environment', () => {
    process.env.JWT_SECRET = 'from-env';
    const { env } = require('../../src/config/env');
    expect(env.jwtSecret).toBe('from-env');
  });

  it('throws when JWT_SECRET is missing', () => {
    delete process.env.JWT_SECRET;
    expect(() => require('../../src/config/env')).toThrow(/JWT_SECRET/);
  });
});
