import { RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../utils/AppError';

type Schemas = {
  body?: z.ZodType;
  params?: z.ZodType;
  query?: z.ZodType;
};

/**
 * Validates req.body / req.params / req.query with Zod schemas.
 * Parsed (coerced) values are stored back on the request (query on res.locals.query,
 * because req.query is read-only in Express 5).
 */
export const validate =
  (schemas: Schemas): RequestHandler =>
  (req, res, next) => {
    const issues: { location: string; path: string; message: string }[] = [];

    for (const location of ['body', 'params', 'query'] as const) {
      const schema = schemas[location];
      if (!schema) continue;
      const result = schema.safeParse(req[location] ?? {});
      if (!result.success) {
        for (const issue of result.error.issues) {
          issues.push({ location, path: issue.path.join('.'), message: issue.message });
        }
      } else if (location === 'body') {
        req.body = result.data;
      } else if (location === 'params') {
        Object.assign(req.params, result.data);
      } else {
        res.locals.query = result.data;
      }
    }

    if (issues.length > 0) return next(AppError.badRequest('Validation failed', issues));
    next();
  };
