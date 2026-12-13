import { z } from 'zod';

export const setAdminBody = z.object({ isAdmin: z.boolean() });
