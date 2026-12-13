import { Types } from 'mongoose';
import { assertOwnerOrAdmin, isOwnerOrAdmin } from '../../src/utils/permissions';
import { AppError } from '../../src/utils/AppError';

describe('permissions', () => {
  const ownerId = new Types.ObjectId();

  it('allows the owner', () => {
    expect(isOwnerOrAdmin({ id: ownerId.toString(), isAdmin: false }, ownerId)).toBe(true);
  });

  it('allows an admin who is not the owner', () => {
    expect(isOwnerOrAdmin({ id: 'someone-else', isAdmin: true }, ownerId)).toBe(true);
  });

  it('denies another regular user', () => {
    expect(isOwnerOrAdmin({ id: 'someone-else', isAdmin: false }, ownerId)).toBe(false);
  });

  it('assertOwnerOrAdmin throws 403 when denied', () => {
    expect(() => assertOwnerOrAdmin({ id: 'x', isAdmin: false }, ownerId)).toThrow(AppError);
    try {
      assertOwnerOrAdmin({ id: 'x', isAdmin: false }, ownerId);
    } catch (e) {
      expect((e as AppError).statusCode).toBe(403);
    }
  });
});
