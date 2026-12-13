import request from 'supertest';
import app from '../../src/app';
import { User, Role } from '../../src/models/User';
import { signToken } from '../../src/services/token.service';

let counter = 0;

/** Creates a user directly in the DB and returns it with a valid JWT. */
export async function createUserWithToken(role: Role = 'user') {
  counter += 1;
  const user = await User.create({
    username: `user${counter}`,
    email: `user${counter}@example.com`,
    password: 'Password123',
    role,
  });
  const token = signToken({ id: user.id, role: user.role });
  return { user, token, auth: { Authorization: `Bearer ${token}` } };
}

export const api = () => request(app);
