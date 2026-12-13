import { User } from '../../src/models/User';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';

describe('User model', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  const data = { username: 'eden', email: 'Eden@Example.com', password: 'Password123' };

  it('hashes the password on save and never returns it by default', async () => {
    const created = await User.create(data);
    const found = await User.findById(created.id);
    expect(found?.toObject()).not.toHaveProperty('password');

    const withPassword = await User.findById(created.id).select('+password');
    expect(withPassword?.password).not.toBe('Password123');
    expect(await withPassword?.comparePassword('Password123')).toBe(true);
    expect(await withPassword?.comparePassword('wrong')).toBe(false);
  });

  it('defaults role to "user" and lowercases email', async () => {
    const user = await User.create(data);
    expect(user.role).toBe('user');
    expect(user.email).toBe('eden@example.com');
  });

  it('removes password from JSON output', async () => {
    const user = await User.create(data);
    expect(JSON.parse(JSON.stringify(user))).not.toHaveProperty('password');
  });

  it('enforces unique email and username', async () => {
    await User.init();
    await User.create(data);
    await expect(User.create({ ...data, username: 'other' })).rejects.toMatchObject({
      code: 11000,
    });
    await expect(User.create({ ...data, email: 'x@example.com' })).rejects.toMatchObject({
      code: 11000,
    });
  });

  it('requires username, email and password', async () => {
    await expect(User.create({})).rejects.toThrow(/username|email|password/);
  });

  it('rejects an unknown role', async () => {
    await expect(User.create({ ...data, role: 'superuser' as never })).rejects.toThrow();
  });
});
