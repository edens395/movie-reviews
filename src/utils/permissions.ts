import { Types } from 'mongoose';
import { Role } from '../models/User';
import { AppError } from './AppError';

export interface Actor {
  id: string;
  role: Role;
}

/** Admins can act on anything; everyone else only on resources they own. */
export function isOwnerOrAdmin(actor: Actor, ownerId: Types.ObjectId | string): boolean {
  return actor.role === 'admin' || ownerId.toString() === actor.id;
}

export function assertOwnerOrAdmin(actor: Actor, ownerId: Types.ObjectId | string): void {
  if (!isOwnerOrAdmin(actor, ownerId)) throw AppError.forbidden();
}
