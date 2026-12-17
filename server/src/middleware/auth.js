import { User } from '../models/User.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';
import { verifyToken } from '../utils/token.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.get('authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Sign in to continue');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new HttpError(401, 'Your session has expired. Sign in again');
  }

  const user = await User.findById(payload.sub);
  if (!user || user.tokenVersion !== payload.tv) {
    throw new HttpError(401, 'Your session has expired. Sign in again');
  }

  req.user = user;
  next();
});
