export type Priority = 'low' | 'medium' | 'high';

export type User = {
  id: string;
  name: string;
  email: string;
  bio?: string;
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  dueDate: string;
  completed: boolean;
  completedAt?: string | null;
  createdAt: string;
};

export type TaskStats = {
  total: number;
  pending: number;
  completed: number;
  overdue: number;
  upcoming: number;
};
