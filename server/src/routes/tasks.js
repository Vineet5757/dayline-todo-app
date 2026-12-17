import { Router } from 'express';
import { Task, PRIORITY_RANK } from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { objectIdSchema, taskCreateSchema, taskListQuerySchema, taskUpdateSchema } from '../schemas.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';

const router = Router();

// Every task route requires a signed-in user...
router.use(requireAuth);

// ...and EVERY query below is scoped with { owner: req.user._id }.
// A task that belongs to someone else is indistinguishable from one that does not
// exist: both return 404, so ids cannot be probed.
const ownedBy = (req) => ({ owner: req.user._id });

function parseId(req) {
  const parsed = objectIdSchema.safeParse(req.params.id);
  if (!parsed.success) throw new HttpError(404, 'Task not found');
  return parsed.data;
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  due: { dueDate: 1, _id: 1 },
  '-due': { dueDate: -1, _id: -1 },
  priority: { priorityRank: -1, dueDate: 1, _id: 1 },
  newest: { createdAt: -1, _id: -1 },
};

function buildListFilter(req, query, now) {
  const filter = ownedBy(req);

  switch (query.status) {
    case 'pending':
      filter.completed = false;
      break;
    case 'completed':
      filter.completed = true;
      break;
    case 'overdue':
      filter.completed = false;
      filter.dueDate = { $lt: now };
      break;
    case 'upcoming':
      filter.completed = false;
      filter.dueDate = { $gte: now };
      break;
    default:
      break;
  }

  if (query.priority) filter.priority = query.priority;

  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }
  return filter;
}

// GET /api/tasks?status=&priority=&q=&sort=&page=&limit=
router.get(
  '/',
  validate(taskListQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { page, limit, sort } = req.query;
    const filter = buildListFilter(req, req.query, new Date());

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort(SORTS[sort])
        .skip((page - 1) * limit)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    res.json({ tasks, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
  })
);

// GET /api/tasks/stats  (declared before /:id so "stats" is not treated as an id)
// Pending = not completed. Every pending task is either overdue or upcoming.
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const now = new Date();
    const mine = ownedBy(req);
    const [total, completed, overdue, upcoming] = await Promise.all([
      Task.countDocuments(mine),
      Task.countDocuments({ ...mine, completed: true }),
      Task.countDocuments({ ...mine, completed: false, dueDate: { $lt: now } }),
      Task.countDocuments({ ...mine, completed: false, dueDate: { $gte: now } }),
    ]);
    res.json({ total, completed, pending: overdue + upcoming, overdue, upcoming });
  })
);

// POST /api/tasks
router.post(
  '/',
  validate(taskCreateSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;
    const task = await Task.create({
      ...data,
      priorityRank: PRIORITY_RANK[data.priority],
      owner: req.user._id, // always the signed-in user, never taken from the request body
    });
    res.status(201).json({ task });
  })
);

// GET /api/tasks/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findOne({ _id: parseId(req), ...ownedBy(req) });
    if (!task) throw new HttpError(404, 'Task not found');
    res.json({ task });
  })
);

// PATCH /api/tasks/:id  (edit fields, and/or complete / reopen via { completed })
router.patch(
  '/:id',
  validate(taskUpdateSchema),
  asyncHandler(async (req, res) => {
    const update = { ...req.body };

    if (update.priority) update.priorityRank = PRIORITY_RANK[update.priority];
    if (typeof update.completed === 'boolean') {
      update.completedAt = update.completed ? new Date() : null;
    }

    const task = await Task.findOneAndUpdate(
      { _id: parseId(req), ...ownedBy(req) },
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!task) throw new HttpError(404, 'Task not found');
    res.json({ task });
  })
);

// DELETE /api/tasks/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const task = await Task.findOneAndDelete({ _id: parseId(req), ...ownedBy(req) });
    if (!task) throw new HttpError(404, 'Task not found');
    res.status(204).end();
  })
);

export default router;
