import jwt from 'jsonwebtoken';
import { signToken, verifyToken } from '../../src/services/token.service';
import { AppError } from '../../src/utils/AppError';

describe('token service', () => {
  const payload = { id: '507f1f77bcf86cd799439011', role: 'user' as const };

  it('signs a token that verifies back to the same payload', () => {
    const token = signToken(payload);
    expect(verifyToken(token)).toEqual(payload);
  });

  it('rejects a token signed with another secret', () => {
    const token = jwt.sign(payload, 'other-secret');
    expect(() => verifyToken(token)).toThrow(AppError);
  });

  it('rejects an expired token', () => {
    const token = jwt.sign(payload, process.env.JWT_SECRET as string, { expiresIn: -10 });
    expect(() => verifyToken(token)).toThrow(/expired/i);
  });

  it('rejects garbage', () => {
    expect(() => verifyToken('not.a.token')).toThrow(AppError);
  });
});
