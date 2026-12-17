import { z } from 'zod';
import { PRIORITIES } from './models/Task.js';

const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(254);

// bcrypt only uses the first 72 bytes, so cap the length there.
const newPassword = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use at most 72 characters')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');

const isoDate = z
  .string()
  .datetime({ offset: true, message: 'Enter a valid date and time' })
  .transform((v) => new Date(v));

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name').max(60),
    email,
    password: newPassword,
  })
  .strict();

export const loginSchema = z
  .object({
    email,
    password: z.string().min(1, 'Enter your password').max(72),
  })
  .strict();

export const taskCreateSchema = z
  .object({
    title: z.string().trim().min(1, 'Give the task a title').max(120),
    description: z.string().trim().max(2000).default(''),
    priority: z.enum(PRIORITIES).default('medium'),
    dueDate: isoDate,
  })
  .strict();

export const taskUpdateSchema = z
  .object({
    title: z.string().trim().min(1, 'Give the task a title').max(120),
    description: z.string().trim().max(2000),
    priority: z.enum(PRIORITIES),
    dueDate: isoDate,
    completed: z.boolean(),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const taskListQuerySchema = z
  .object({
    status: z.enum(['all', 'pending', 'completed', 'overdue', 'upcoming']).default('all'),
    priority: z.enum(PRIORITIES).optional(),
    q: z.string().trim().max(100).optional(),
    sort: z.enum(['due', '-due', 'priority', 'newest']).default('due'),
    page: z.coerce.number().int().min(1).max(10000).default(1),
    limit: z.coerce.number().int().min(1).max(200).default(25),
  })
  .strict();

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your name').max(60),
    email,
    bio: z.string().trim().max(200),
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, { message: 'Nothing to update' });

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password').max(72),
    newPassword,
  })
  .strict();

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
