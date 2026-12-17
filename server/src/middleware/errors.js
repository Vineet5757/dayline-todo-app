import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError.js';
import { isProd, isTest } from '../config/env.js';

export function notFound(_req, _res, next) {
  next(new HttpError(404, 'Route not found'));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const errors = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
    return res.status(400).json({ message: errors[0]?.message || 'Validation failed', errors });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'That email is already in use' });
  }

  if (!isTest) console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side', ...(isProd ? {} : { detail: err.message }) });
}
