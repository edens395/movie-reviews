import { Types } from 'mongoose';
import { assertOwnerOrAdmin, isOwnerOrAdmin } from '../../src/utils/permissions';
import { AppError } from '../../src/utils/AppError';

describe('permissions', () => {
  const ownerId = new Types.ObjectId();

  it('allows the owner', () => {
    expect(isOwnerOrAdmin({ id: ownerId.toString(), role: 'user' }, ownerId)).toBe(true);
  });

  it('allows an admin who is not the owner', () => {
    expect(isOwnerOrAdmin({ id: 'someone-else', role: 'admin' }, ownerId)).toBe(true);
  });

  it('denies another regular user', () => {
    expect(isOwnerOrAdmin({ id: 'someone-else', role: 'user' }, ownerId)).toBe(false);
  });

  it('assertOwnerOrAdmin throws 403 when denied', () => {
    expect(() => assertOwnerOrAdmin({ id: 'x', role: 'user' }, ownerId)).toThrow(AppError);
    try {
      assertOwnerOrAdmin({ id: 'x', role: 'user' }, ownerId);
    } catch (e) {
      expect((e as AppError).statusCode).toBe(403);
    }
  });
});
