import { Types } from 'mongoose';
import { assertCreatorOrAdmin, isCreatorOrAdmin } from '../../src/utils/permissions';
import { AppError } from '../../src/utils/AppError';

describe('permissions', () => {
  const creatorId = new Types.ObjectId();

  it('allows the user who created it', () => {
    expect(isCreatorOrAdmin({ id: creatorId.toString(), isAdmin: false }, creatorId)).toBe(true);
  });

  it('allows an admin who did not create it', () => {
    expect(isCreatorOrAdmin({ id: 'someone-else', isAdmin: true }, creatorId)).toBe(true);
  });

  it('denies another regular user', () => {
    expect(isCreatorOrAdmin({ id: 'someone-else', isAdmin: false }, creatorId)).toBe(false);
  });

  it('assertCreatorOrAdmin throws 403 when denied', () => {
    let error: unknown;
    try {
      assertCreatorOrAdmin({ id: 'x', isAdmin: false }, creatorId);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).statusCode).toBe(403);
  });
});
