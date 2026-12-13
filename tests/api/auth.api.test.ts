import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { api, createUserWithToken } from '../helpers/auth';

describe('Auth API', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  const newUser = { username: 'eden', email: 'eden@example.com', password: 'Password123' };

  describe('POST /auth/signup', () => {
    it('creates a regular (non-admin) user and returns a token', async () => {
      const res = await api().post('/auth/signup').send(newUser);
      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        username: 'eden',
        email: 'eden@example.com',
        isAdmin: false,
      });
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('ignores isAdmin sent by the client', async () => {
      const res = await api()
        .post('/auth/signup')
        .send({ ...newUser, isAdmin: true });
      expect(res.status).toBe(201);
      expect(res.body.user.isAdmin).toBe(false);
    });

    it('returns 400 for invalid input', async () => {
      const res = await api()
        .post('/auth/signup')
        .send({ username: 'a', email: 'not-an-email', password: '123' });
      expect(res.status).toBe(400);
      const paths = res.body.error.details.map((d: { path: string }) => d.path).sort();
      expect(paths).toEqual(['email', 'password', 'username']);
    });

    it('returns 409 when the email is already signed up', async () => {
      await api().post('/auth/signup').send(newUser);
      const res = await api()
        .post('/auth/signup')
        .send({ ...newUser, username: 'other' });
      expect(res.status).toBe(409);
    });
  });

  describe('POST /auth/login', () => {
    beforeEach(async () => {
      await api().post('/auth/signup').send(newUser);
    });

    it('returns a token for correct credentials', async () => {
      const res = await api()
        .post('/auth/login')
        .send({ email: newUser.email, password: newUser.password });
      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user.email).toBe(newUser.email);
    });

    it('is case-insensitive for email', async () => {
      const res = await api()
        .post('/auth/login')
        .send({ email: 'EDEN@example.com', password: newUser.password });
      expect(res.status).toBe(200);
    });

    it('returns 401 for a wrong password', async () => {
      const res = await api()
        .post('/auth/login')
        .send({ email: newUser.email, password: 'nope1234' });
      expect(res.status).toBe(401);
    });

    it('returns 401 for an unknown email', async () => {
      const res = await api()
        .post('/auth/login')
        .send({ email: 'nobody@example.com', password: newUser.password });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /auth/current-user', () => {
    it('returns the current user', async () => {
      const { user, auth } = await createUserWithToken();
      const res = await api().get('/auth/current-user').set(auth);
      expect(res.status).toBe(200);
      expect(res.body.user.id).toBe(user.id);
    });

    it('returns 401 without a token', async () => {
      const res = await api().get('/auth/current-user');
      expect(res.status).toBe(401);
    });

    it('returns 401 when the user no longer exists', async () => {
      const { user, auth } = await createUserWithToken();
      await user.deleteOne();
      const res = await api().get('/auth/current-user').set(auth);
      expect(res.status).toBe(401);
    });
  });
});
