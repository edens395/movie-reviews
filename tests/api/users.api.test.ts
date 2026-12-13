import { Types } from 'mongoose';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { api, createUserWithToken } from '../helpers/auth';
import { User } from '../../src/models/User';

describe('Users API (admin)', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  describe('GET /api/users', () => {
    it('lets an admin list users without passwords', async () => {
      const admin = await createUserWithToken('admin');
      await createUserWithToken();
      const res = await api().get('/api/users').set(admin.auth);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0]).not.toHaveProperty('password');
      expect(res.body.pagination).toMatchObject({ page: 1, total: 2 });
    });

    it('returns 403 for a regular user', async () => {
      const { auth } = await createUserWithToken();
      expect((await api().get('/api/users').set(auth)).status).toBe(403);
    });

    it('returns 401 without a token', async () => {
      expect((await api().get('/api/users')).status).toBe(401);
    });
  });

  describe('GET /api/users/:id', () => {
    it('returns a user to an admin', async () => {
      const admin = await createUserWithToken('admin');
      const { user } = await createUserWithToken();
      const res = await api().get(`/api/users/${user.id}`).set(admin.auth);
      expect(res.status).toBe(200);
      expect(res.body.user.username).toBe(user.username);
    });

    it('returns 404 for an unknown id and 400 for an invalid id', async () => {
      const admin = await createUserWithToken('admin');
      const missing = await api().get(`/api/users/${new Types.ObjectId()}`).set(admin.auth);
      expect(missing.status).toBe(404);
      const invalid = await api().get('/api/users/abc').set(admin.auth);
      expect(invalid.status).toBe(400);
    });
  });

  describe('PATCH /api/users/:id/role', () => {
    it('lets an admin promote a user', async () => {
      const admin = await createUserWithToken('admin');
      const { user } = await createUserWithToken();
      const res = await api()
        .patch(`/api/users/${user.id}/role`)
        .set(admin.auth)
        .send({ role: 'admin' });
      expect(res.status).toBe(200);
      expect(res.body.user.role).toBe('admin');
    });

    it('rejects an invalid role', async () => {
      const admin = await createUserWithToken('admin');
      const { user } = await createUserWithToken();
      const res = await api()
        .patch(`/api/users/${user.id}/role`)
        .set(admin.auth)
        .send({ role: 'god' });
      expect(res.status).toBe(400);
    });

    it('does not let an admin change their own role', async () => {
      const admin = await createUserWithToken('admin');
      const res = await api()
        .patch(`/api/users/${admin.user.id}/role`)
        .set(admin.auth)
        .send({ role: 'user' });
      expect(res.status).toBe(400);
    });

    it('returns 403 for a regular user', async () => {
      const { user, auth } = await createUserWithToken();
      const res = await api().patch(`/api/users/${user.id}/role`).set(auth).send({ role: 'admin' });
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('lets an admin delete a user', async () => {
      const admin = await createUserWithToken('admin');
      const { user } = await createUserWithToken();
      const res = await api().delete(`/api/users/${user.id}`).set(admin.auth);
      expect(res.status).toBe(204);
      expect(await User.findById(user.id)).toBeNull();
    });

    it('does not let an admin delete themselves', async () => {
      const admin = await createUserWithToken('admin');
      const res = await api().delete(`/api/users/${admin.user.id}`).set(admin.auth);
      expect(res.status).toBe(400);
    });

    it('returns 403 for a regular user', async () => {
      const { auth } = await createUserWithToken();
      const other = await createUserWithToken();
      expect((await api().delete(`/api/users/${other.user.id}`).set(auth)).status).toBe(403);
    });
  });
});
