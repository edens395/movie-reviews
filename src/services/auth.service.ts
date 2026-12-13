import { User, UserDocument } from '../models/User';
import { AppError } from '../utils/AppError';
import { signToken } from './token.service';

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export interface AuthResult {
  user: UserDocument;
  token: string;
}

const issue = (user: UserDocument): AuthResult => ({
  user,
  token: signToken({ id: user.id, role: user.role }),
});

export async function register(input: RegisterInput): Promise<AuthResult> {
  const exists = await User.exists({
    $or: [{ email: input.email.toLowerCase() }, { username: input.username }],
  });
  if (exists) throw AppError.conflict('A user with this email or username already exists');
  // role is never taken from the client: new users are always regular users
  const user = await User.create({ ...input, role: 'user' });
  return issue(user);
}

export async function login(email: string, password: string): Promise<AuthResult> {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw AppError.unauthorized('Invalid email or password');
  }
  return issue(user);
}
