import { RequestHandler } from 'express';
import * as userService from '../services/user.service';

export const getAllUsers: RequestHandler = async (_req, res) => {
  res.json({ users: await userService.getAllUsers() });
};

export const getUserById: RequestHandler = async (req, res) => {
  res.json({ user: await userService.getUserById(req.params.id as string) });
};

/** Makes a user an admin, or a regular user again. */
export const setUserAdmin: RequestHandler = async (req, res) => {
  const user = await userService.setUserAdmin(
    req.user!.id,
    req.params.id as string,
    req.body.isAdmin,
  );
  res.json({ user });
};

export const deleteUser: RequestHandler = async (req, res) => {
  await userService.deleteUser(req.user!.id, req.params.id as string);
  res.status(204).send();
};
