import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { passwordChangeSchema, profileUpdateSchema } from '../schemas.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';
import { signToken } from '../utils/token.js';

const router = Router();
router.use(requireAuth);

router.get('/me', (req, res) => {
  res.json({ user: req.user });
});

// PATCH /api/users/me  (name, email, bio)
router.patch(
  '/me',
  validate(profileUpdateSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    if (email && email !== req.user.email) {
      if (await User.exists({ email, _id: { $ne: req.user._id } })) {
        throw new HttpError(409, 'That email is already in use');
      }
    }
    Object.assign(req.user, req.body);
    await req.user.save();
    res.json({ user: req.user });
  })
);

// PUT /api/users/me/password
// Revokes every other session by bumping tokenVersion and returns a fresh token for this one.
router.put(
  '/me/password',
  validate(passwordChangeSchema),
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');

    if (!(await user.verifyPassword(currentPassword))) {
      throw new HttpError(400, 'Your current password is incorrect', [
        { path: 'currentPassword', message: 'Your current password is incorrect' },
      ]);
    }
    if (currentPassword === newPassword) {
      throw new HttpError(400, 'Choose a password you have not used here before', [
        { path: 'newPassword', message: 'Choose a password you have not used here before' },
      ]);
    }

    await user.setPassword(newPassword);
    user.tokenVersion += 1;
    await user.save();

    res.json({ token: signToken(user), user });
  })
);

export default router;
