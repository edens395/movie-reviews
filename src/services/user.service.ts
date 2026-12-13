import { User, UserDocument, Role } from '../models/User';
import { AppError } from '../utils/AppError';

export async function getUserById(id: string): Promise<UserDocument> {
  const user = await User.findById(id);
  if (!user) throw AppError.notFound('User not found');
  return user;
}

export async function listUsers(page: number, limit: number) {
  const [data, total] = await Promise.all([
    User.find()
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(),
  ]);
  return { data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function updateUserRole(actorId: string, id: string, role: Role) {
  if (actorId === id) throw AppError.badRequest('You cannot change your own role');
  const user = await getUserById(id);
  user.role = role;
  await user.save();
  return user;
}

export async function deleteUser(actorId: string, id: string): Promise<void> {
  if (actorId === id) throw AppError.badRequest('You cannot delete your own account here');
  const user = await getUserById(id);
  await user.deleteOne();
}
