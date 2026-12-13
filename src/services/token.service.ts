import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export interface TokenPayload {
  id: string;
  isAdmin: boolean;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload & TokenPayload;
    return { id: decoded.id, isAdmin: decoded.isAdmin };
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) throw AppError.unauthorized('Token expired');
    throw AppError.unauthorized('Invalid token');
  }
}
