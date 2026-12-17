import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProgressRing } from '../components/ProgressRing';
import { api } from '../lib/api';
import type { Task, TaskStats } from '../lib/types';
import { useAuth } from '../store/auth';

export default function Dashboard() {
  const user = useAuth((s) => s.user);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [upcoming, setUpcoming] = useState<Task[]>([]);
  useEffect(() => {
    Promise.all([
      api<{ tasks: Task[] }>('/tasks?status=pending&sort=due&limit=5'),
      api<TaskStats>('/tasks/stats'),
    ]).then(([list, counts]) => { setUpcoming(list.tasks); setStats(counts); }).catch(() => {});
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  return <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
    <header className="flex items-end justify-between"><div><p className="text-sm text-ink-soft">{new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}</p><h1 className="mt-1 text-3xl font-semibold">Good {greeting}, {user?.name?.split(' ')[0]}</h1></div><Link className="btn-primary" to="/tasks"><Plus className="h-4 w-4" /><span className="hidden sm:inline">New task</span></Link></header>

    <section className="mt-7 grid gap-4 lg:grid-cols-[1.55fr_1fr]"><div className="card flex items-center justify-between gap-5 p-5 sm:p-7"><div><p className="text-sm font-medium text-ink-soft">Today's progress</p><h2 className="mt-2 max-w-sm font-display text-2xl font-semibold sm:text-3xl">{stats?.completed ? 'Momentum is building.' : 'Make the first move.'}</h2><p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">{stats ? `${stats.completed} of ${stats.total} tasks complete. ${stats.overdue ? `${stats.overdue} need attention.` : 'Your list is in good shape.'}` : 'Loading your progress...'}</p></div><ProgressRing done={stats?.completed || 0} total={stats?.total || 0} size={150} /></div><div className="grid grid-cols-3 gap-2 lg:grid-cols-1"><div className="card p-4 sm:p-5"><p className="text-xs text-ink-soft sm:text-sm">Pending</p><p className="mt-1 text-2xl font-semibold text-accent sm:text-3xl">{stats?.pending ?? '–'}</p></div><div className="card p-4 sm:p-5"><p className="text-xs text-ink-soft sm:text-sm">Overdue</p><p className="mt-1 text-2xl font-semibold text-danger sm:text-3xl">{stats?.overdue ?? '–'}</p></div><div className="card p-4 sm:p-5"><p className="text-xs text-ink-soft sm:text-sm">Completed</p><p className="mt-1 text-2xl font-semibold text-ok sm:text-3xl">{stats?.completed ?? '–'}</p></div></div></section>

    <section className="card mt-4 overflow-hidden"><div className="flex items-center justify-between border-b border-line px-5 py-4"><div><p className="text-xs font-medium uppercase text-accent">Priority queue</p><h2 className="mt-1 font-semibold">Up next</h2></div><Link className="flex items-center gap-1 text-sm font-medium text-accent" to="/tasks">View all<ArrowRight className="h-4 w-4" /></Link></div>{upcoming.length ? <div className="divide-y divide-line">{upcoming.map((task) => { const overdue = new Date(task.dueDate).getTime() < Date.now(); return <div key={task.id} className="flex items-center gap-3 px-5 py-4"><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${task.priority === 'high' ? 'bg-danger' : task.priority === 'medium' ? 'bg-warn' : 'bg-ok'}`} /><div className="min-w-0 flex-1"><p className="truncate font-medium">{task.title}</p>{task.description && <p className="mt-1 truncate text-sm text-ink-soft">{task.description}</p>}</div><span className={`ml-2 shrink-0 text-xs sm:text-sm ${overdue ? 'font-medium text-danger' : 'text-ink-soft'}`}>{new Date(task.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span></div>; })}</div> : <div className="px-5 py-12 text-center"><CheckCircle2 className="mx-auto h-8 w-8 text-ok" /><p className="mt-3 font-medium">Your queue is clear</p><p className="mt-1 text-sm text-ink-soft">Add a task when something needs attention.</p></div>}</section>
  </div>;
}
