import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { api, createUserWithToken } from '../helpers/auth';

describe('Auth API', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  const newUser = { username: 'eden', email: 'eden@example.com', password: 'Password123' };

  describe('POST /api/auth/register', () => {
    it('creates a user with role "user" and returns a token', async () => {
      const res = await api().post('/api/auth/register').send(newUser);
      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        username: 'eden',
        email: 'eden@example.com',
        role: 'user',
      });
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('ignores a role sent by the client', async () => {
      const res = await api()
        .post('/api/auth/register')
        .send({ ...newUser, role: 'admin' });
      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('returns 400 for invalid input', async () => {
      const res = await api()
        .post('/api/auth/register')
        .send({ username: 'a', email: 'not-an-email', password: '123' });
      expect(res.status).toBe(400);
      const paths = res.body.error.details.map((d: { path: string }) => d.path).sort();
      expect(paths).toEqual(['email', 'password', 'username']);
    });

    it('returns 409 when the email is already registered', async () => {
      await api().post('/api/auth/register').send(newUser);
      const res = await api()
        .post('/api/auth/register')
        .send({ ...newUser, username: 'other' });
      expect(res.status).toBe(409);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await api().post('/api/auth/register').send(newUser);
    });

    it('returns a token for correct credentials', async () => {
      const res = await api()
        .post('/api/auth/login')
        .send({ email: newUser.email, password: newUser.password });
      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user.email).toBe(newUser.email);
    });

    it('is case-insensitive for email', async () => {
      const res = await api()
        .post('/api/auth/login')
        .send({ email: 'EDEN@example.com', password: newUser.password });
      expect(res.status).toBe(200);
    });

    it('returns 401 for a wrong password', async () => {
      const res = await api()
        .post('/api/auth/login')
        .send({ email: newUser.email, password: 'nope1234' });
      expect(res.status).toBe(401);
    });

    it('returns 401 for an unknown email', async () => {
      const res = await api()
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: newUser.password });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns the current user', async () => {
      const { user, auth } = await createUserWithToken();
      const res = await api().get('/api/auth/me').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.user.id).toBe(user.id);
    });

    it('returns 401 without a token', async () => {
      const res = await api().get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns 401 when the user no longer exists', async () => {
      const { user, auth } = await createUserWithToken();
      await user.deleteOne();
      const res = await api().get('/api/auth/me').set(auth);
      expect(res.status).toBe(401);
    });
  });
});
