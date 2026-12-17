import { create } from 'zustand';
import type { Task, TaskStats } from '../lib/types';

type TaskState = {
  tasks: Task[];
  stats: TaskStats | null;
  setTasks: (tasks: Task[]) => void;
  setStats: (stats: TaskStats) => void;
  reset: () => void;
};

export const useTasks = create<TaskState>((set) => ({
  tasks: [],
  stats: null,
  setTasks: (tasks) => set({ tasks }),
  setStats: (stats) => set({ stats }),
  reset: () => set({ tasks: [], stats: null }),
}));
