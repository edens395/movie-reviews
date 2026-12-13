import { RequestHandler } from 'express';
import '../types/express';
import { Role } from '../models/User';
import { verifyToken } from '../services/token.service';
import { AppError } from '../utils/AppError';

/** Requires a valid "Authorization: Bearer <token>" header and sets req.user. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(AppError.unauthorized());
  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    next(err);
  }
};

/** Must run after authenticate. Allows only the given roles. */
export const authorize =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(AppError.unauthorized());
    if (!roles.includes(req.user.role)) return next(AppError.forbidden());
    next();
  };
