import { Types } from 'mongoose';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { api, createUserWithToken } from '../helpers/auth';
import { User } from '../../src/models/User';

describe('Users API (admin)', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  describe('GET /users', () => {
    it('lets an admin list users without passwords', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      await createUserWithToken();
      const res = await api().get('/users').set(admin.auth);
      expect(res.status).toBe(200);
      expect(res.body.users).toHaveLength(2);
      expect(res.body.users[0]).not.toHaveProperty('password');
    });

    it('returns 403 for a regular user', async () => {
      const { auth } = await createUserWithToken();
      expect((await api().get('/users').set(auth)).status).toBe(403);
    });

    it('returns 401 without a token', async () => {
      expect((await api().get('/users')).status).toBe(401);
    });
  });

  describe('GET /users/:id', () => {
    it('returns a user to an admin', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      const { user } = await createUserWithToken();
      const res = await api().get(`/users/${user.id}`).set(admin.auth);
      expect(res.status).toBe(200);
      expect(res.body.user.username).toBe(user.username);
    });

    it('returns 404 for an unknown id and 400 for an invalid id', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      const missing = await api().get(`/users/${new Types.ObjectId()}`).set(admin.auth);
      expect(missing.status).toBe(404);
      const invalid = await api().get('/users/abc').set(admin.auth);
      expect(invalid.status).toBe(400);
    });
  });

  describe('PATCH /users/:id/admin', () => {
    it('lets an admin make a user admin', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      const { user } = await createUserWithToken();
      const res = await api()
        .patch(`/users/${user.id}/admin`)
        .set(admin.auth)
        .send({ isAdmin: true });
      expect(res.status).toBe(200);
      expect(res.body.user.isAdmin).toBe(true);
    });

    it('rejects a non-boolean isAdmin', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      const { user } = await createUserWithToken();
      const res = await api()
        .patch(`/users/${user.id}/admin`)
        .set(admin.auth)
        .send({ isAdmin: 'yes' });
      expect(res.status).toBe(400);
    });

    it('does not let an admin change their own admin status', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      const res = await api()
        .patch(`/users/${admin.user.id}/admin`)
        .set(admin.auth)
        .send({ isAdmin: false });
      expect(res.status).toBe(400);
    });

    it('returns 403 for a regular user', async () => {
      const { user, auth } = await createUserWithToken();
      const res = await api().patch(`/users/${user.id}/admin`).set(auth).send({ isAdmin: true });
      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /users/:id', () => {
    it('lets an admin delete a user', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      const { user } = await createUserWithToken();
      const res = await api().delete(`/users/${user.id}`).set(admin.auth);
      expect(res.status).toBe(204);
      expect(await User.findById(user.id)).toBeNull();
    });

    it('does not let an admin delete themselves', async () => {
      const admin = await createUserWithToken({ isAdmin: true });
      const res = await api().delete(`/users/${admin.user.id}`).set(admin.auth);
      expect(res.status).toBe(400);
    });

    it('returns 403 for a regular user', async () => {
      const { auth } = await createUserWithToken();
      const other = await createUserWithToken();
      expect((await api().delete(`/users/${other.user.id}`).set(auth)).status).toBe(403);
    });
  });
});
