import { z } from 'zod';
import { ROLES } from '../models/User';

export const roleBody = z.object({ role: z.enum(ROLES) });
