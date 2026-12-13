import { RequestHandler } from 'express';
import * as userService from '../services/user.service';

export const list: RequestHandler = async (_req, res) => {
  res.json({ users: await userService.listUsers() });
};

export const getOne: RequestHandler = async (req, res) => {
  res.json({ user: await userService.getUserById(req.params.id as string) });
};

export const updateRole: RequestHandler = async (req, res) => {
  const user = await userService.updateUserRole(
    req.user!.id,
    req.params.id as string,
    req.body.role,
  );
  res.json({ user });
};

export const remove: RequestHandler = async (req, res) => {
  await userService.deleteUser(req.user!.id, req.params.id as string);
  res.status(204).send();
};
