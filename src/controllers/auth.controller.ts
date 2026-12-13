import { RequestHandler } from 'express';
import * as authService from '../services/auth.service';
import { getUserById } from '../services/user.service';
import { AppError } from '../utils/AppError';

export const signup: RequestHandler = async (req, res) => {
  const result = await authService.signup(req.body);
  res.status(201).json(result);
};

export const login: RequestHandler = async (req, res) => {
  const result = await authService.login(req.body.email, req.body.password);
  res.json(result);
};

/** Returns the logged-in user. */
export const getCurrentUser: RequestHandler = async (req, res) => {
  try {
    const user = await getUserById(req.user!.id);
    res.json({ user });
  } catch (err) {
    // token is valid but the account was deleted
    if (err instanceof AppError && err.statusCode === 404) throw AppError.unauthorized();
    throw err;
  }
};
