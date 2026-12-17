import { useEffect, useState } from 'react';
import { CalendarClock, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { Priority, Task } from '../lib/types';
import { TaskModal } from '../components/TaskModal';
import { Toast, type ToastState } from '../components/Toast';

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('');
  const [sort, setSort] = useState('due');
  const [toast, setToast] = useState<ToastState>(null);

  const notify = (message: string, kind: 'success' | 'error' = 'success') => {
    setToast({ message, kind });
    window.setTimeout(() => setToast(null), 2600);
  };

  const load = async () => {
    const params = new URLSearchParams({ status, sort, limit: '100' });
    if (q) params.set('q', q);
    if (priority) params.set('priority', priority);
    try { const data = await api<{ tasks: Task[] }>(`/tasks?${params}`); setTasks(data.tasks); } catch { notify('Could not load tasks', 'error'); }
  };

  useEffect(() => { const id = window.setTimeout(load, 180); return () => window.clearTimeout(id); }, [q, status, priority, sort]);
  useEffect(() => {
    const open = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'n' && !event.metaKey && !event.ctrlKey && !event.altKey && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) setModalOpen(true);
    };
    window.addEventListener('keydown', open);
    return () => window.removeEventListener('keydown', open);
  }, []);

  const saveTask = async (values: { title: string; description: string; priority: Priority; dueDate: string }) => {
    try {
      if (editing) await api(`/tasks/${editing.id}`, { method: 'PATCH', body: JSON.stringify(values) });
      else await api('/tasks', { method: 'POST', body: JSON.stringify(values) });
      await load(); notify(editing ? 'Task updated' : 'Task created');
    } catch { notify('Could not save task', 'error'); }
  };

  const toggle = async (task: Task) => {
    setTasks((items) => items.map((item) => item.id === task.id ? { ...item, completed: !item.completed } : item));
    try { await api(`/tasks/${task.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !task.completed }) }); notify(task.completed ? 'Task reopened' : 'Task completed'); await load(); } catch { await load(); notify('Could not update task', 'error'); }
  };

  const remove = async (task: Task) => {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    try { await api(`/tasks/${task.id}`, { method: 'DELETE' }); await load(); notify('Task deleted'); } catch { notify('Could not delete task', 'error'); }
  };

  const clearCompleted = async () => {
    const completed = tasks.filter((task) => task.completed);
    if (!completed.length || !window.confirm(`Delete ${completed.length} completed task${completed.length === 1 ? '' : 's'}?`)) return;
    await Promise.all(completed.map((task) => api(`/tasks/${task.id}`, { method: 'DELETE' })));
    await load(); notify(`${completed.length} task${completed.length === 1 ? '' : 's'} cleared`);
  };

  const openCreate = () => { setEditing(null); setModalOpen(true); };

  return <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
    <header className="flex items-center justify-between"><div><p className="text-sm text-ink-soft">Your private list</p><h1 className="mt-1 text-3xl font-semibold">Tasks</h1></div><button className="btn-primary" onClick={openCreate}><Plus className="h-4 w-4" /><span className="hidden sm:inline">New task</span><kbd className="hidden rounded border border-white/30 px-1 text-[10px] sm:inline">N</kbd></button></header>
    <div className="mt-6 grid gap-2 sm:grid-cols-[minmax(180px,1fr)_150px_150px_150px]"><label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" /><input className="input pl-9" placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} /></label><select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="all">All statuses</option><option value="pending">Pending</option><option value="completed">Completed</option><option value="overdue">Overdue</option><option value="upcoming">Upcoming</option></select><select className="input" value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority"><option value="">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select><select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks"><option value="due">Due date</option><option value="-due">Latest due</option><option value="priority">Priority</option><option value="newest">Newest</option></select></div>
    <div className="mt-4 flex items-center justify-between"><p className="text-sm text-ink-soft">{tasks.length} task{tasks.length === 1 ? '' : 's'}</p>{tasks.some((task) => task.completed) && <button className="text-sm font-medium text-danger hover:underline" onClick={clearCompleted}>Clear completed</button>}</div>
    <section className="mt-3 space-y-2">{tasks.map((task) => { const overdue = !task.completed && new Date(task.dueDate).getTime() < Date.now(); const priorityStyle = task.priority === 'high' ? 'bg-danger/10 text-danger' : task.priority === 'medium' ? 'bg-warn/10 text-warn' : 'bg-ok/10 text-ok'; return <article key={task.id} className="card flex items-start gap-3 p-4 transition-colors hover:border-accent/40"><button className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 ${task.completed ? 'border-ok bg-ok' : 'border-ink-soft/50 hover:border-accent'}`} aria-label={task.completed ? 'Reopen task' : 'Complete task'} onClick={() => toggle(task)}>{task.completed && <span className="block text-center text-[11px] leading-4 text-white">✓</span>}</button><div className="min-w-0 flex-1"><p className={`font-medium ${task.completed ? 'text-ink-soft line-through' : ''}`}>{task.title}</p>{task.description && <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{task.description}</p>}<div className="mt-2 flex flex-wrap items-center gap-2"><span className={`rounded-md px-2 py-1 text-xs font-medium ${priorityStyle}`}>{task.priority}</span><span className={`flex items-center gap-1 text-xs ${overdue ? 'font-medium text-danger' : 'text-ink-soft'}`}><CalendarClock className="h-3.5 w-3.5" />{new Date(task.dueDate).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span></div></div><div className="flex shrink-0"><button className="icon-btn" aria-label="Edit task" onClick={() => { setEditing(task); setModalOpen(true); }}><Pencil className="h-4 w-4" /></button><button className="icon-btn text-danger" aria-label="Delete task" onClick={() => remove(task)}><Trash2 className="h-4 w-4" /></button></div></article>; })}{tasks.length === 0 && <div className="card px-5 py-14 text-center"><p className="font-medium">Nothing in this view</p><p className="mt-1 text-sm text-ink-soft">Try another filter or create a new task.</p><button className="btn-primary mt-5" onClick={openCreate}><Plus className="h-4 w-4" />Create task</button></div>}</section>
    <TaskModal open={modalOpen} task={editing} onClose={() => setModalOpen(false)} onSubmit={saveTask} />
    <Toast toast={toast} />
  </div>;
}
