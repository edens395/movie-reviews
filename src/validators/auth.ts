import { z } from 'zod';

export const registerBody = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Only letters, numbers, ".", "_" and "-"'),
  email: z.email().trim(),
  password: z.string().min(8).max(100),
});

export const loginBody = z.object({
  email: z.string().trim().min(1),
  password: z.string().min(1),
});
