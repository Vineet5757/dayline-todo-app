import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { User, DUMMY_HASH } from '../models/User.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { loginSchema, registerSchema } from '../schemas.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';
import { signToken } from '../utils/token.js';
import { isTest } from '../config/env.js';
import bcrypt from 'bcryptjs';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => isTest,
  message: { message: 'Too many attempts. Try again in a few minutes' },
});

router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    if (await User.exists({ email })) throw new HttpError(409, 'That email is already in use');

    const user = new User({ name, email });
    await user.setPassword(password);
    await user.save();

    res.status(201).json({ token: signToken(user), user });
  })
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');

    // Always run a bcrypt comparison so response time does not reveal whether the email exists.
    const ok = user ? await user.verifyPassword(password) : await bcrypt.compare(password, DUMMY_HASH);
    if (!user || !ok) throw new HttpError(401, 'Incorrect email or password');

    res.json({ token: signToken(user), user });
  })
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Tokens are stateless, so the client discards its token. Logging out here also
// bumps tokenVersion, which revokes the token on every device.
router.post(
  '/logout',
  requireAuth,
  asyncHandler(async (req, res) => {
    req.user.tokenVersion += 1;
    await req.user.save();
    res.status(204).end();
  })
);

export default router;
