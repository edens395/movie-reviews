import { Types } from 'mongoose';
import { AppError } from './AppError';

/** The logged-in user (req.user). */
export interface CurrentUser {
  id: string;
  isAdmin: boolean;
}

/**
 * A movie or review can be edited or deleted only by the user who created it, or by an admin.
 * creatorId is the createdBy field of the movie / review.
 */
export function isCreatorOrAdmin(currentUser: CurrentUser, creatorId: Types.ObjectId | string): boolean {
  return currentUser.isAdmin || creatorId.toString() === currentUser.id;
}

/** Same check, but throws 403 Forbidden when the user is not allowed. */
export function assertCreatorOrAdmin(
  currentUser: CurrentUser,
  creatorId: Types.ObjectId | string,
): void {
  if (!isCreatorOrAdmin(currentUser, creatorId)) throw AppError.forbidden();
}
