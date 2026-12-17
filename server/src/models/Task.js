import mongoose from 'mongoose';

export const PRIORITIES = ['low', 'medium', 'high'];
export const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };

const taskSchema = new mongoose.Schema(
  {
    // Ownership. Set once from the authenticated session, never from client input.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    // Stored so "sort by priority" works in the database (strings sort alphabetically).
    priorityRank: { type: Number, default: PRIORITY_RANK.medium },
    dueDate: { type: Date, required: true },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform(_doc, ret) {
        delete ret._id;
        delete ret.owner;
        delete ret.priorityRank;
        return ret;
      },
    },
  }
);

taskSchema.index({ owner: 1, completed: 1, dueDate: 1 });
taskSchema.index({ owner: 1, createdAt: -1 });

export const Task = mongoose.model('Task', taskSchema);
