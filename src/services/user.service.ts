import { User, UserDocument } from '../models/User';
import { AppError } from '../utils/AppError';

export async function getUserById(id: string): Promise<UserDocument> {
  const user = await User.findById(id);
  if (!user) throw AppError.notFound('User not found');
  return user;
}

export async function getAllUsers(): Promise<UserDocument[]> {
  return User.find().sort({ createdAt: 1 });
}

export async function setUserAdmin(actorId: string, id: string, isAdmin: boolean) {
  if (actorId === id) throw AppError.badRequest('You cannot change your own admin status');
  const user = await getUserById(id);
  user.isAdmin = isAdmin;
  await user.save();
  return user;
}

export async function deleteUser(actorId: string, id: string): Promise<void> {
  if (actorId === id) throw AppError.badRequest('You cannot delete your own account here');
  const user = await getUserById(id);
  await user.deleteOne();
}
