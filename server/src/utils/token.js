import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// The token carries the user id (subject) and the user's current tokenVersion.
// Bumping tokenVersion (e.g. on password change) instantly invalidates old tokens.
export function signToken(user) {
  return jwt.sign({ tv: user.tokenVersion }, env.JWT_SECRET, {
    subject: String(user._id),
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}
