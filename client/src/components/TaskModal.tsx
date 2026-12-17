import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Priority, Task } from '../lib/types';

interface Props {
  task?: Task | null;
  open: boolean;
  onClose: () => void;
  onSubmit: (values: { title: string; description: string; priority: Priority; dueDate: string }) => Promise<void>;
}

function toLocalDate(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function TaskModal({ task, open, onClose, onSubmit }: Props) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      await onSubmit({
        title: String(form.get('title')).trim(),
        description: String(form.get('description')).trim(),
        priority: String(form.get('priority')) as Priority,
        dueDate: new Date(String(form.get('dueDate'))).toISOString(),
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#090d1c]/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <div className="dialog-in w-full max-w-lg rounded-2xl border border-line bg-surface shadow-2xl">
      <div className="flex items-center justify-between border-b border-line px-5 py-4"><div><p className="text-xs font-medium uppercase text-accent">Task details</p><h2 className="mt-1 text-xl font-semibold">{task ? 'Edit task' : 'Create a task'}</h2></div><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button></div>
      <form onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-2">
        <label className="text-sm font-medium sm:col-span-2">Title<input className="input mt-1.5" name="title" required maxLength={120} defaultValue={task?.title} autoFocus /></label>
        <label className="text-sm font-medium sm:col-span-2">Description<textarea className="input mt-1.5 min-h-24 resize-y" name="description" maxLength={2000} defaultValue={task?.description || ''} /></label>
        <label className="text-sm font-medium">Priority<select className="input mt-1.5" name="priority" defaultValue={task?.priority || 'medium'}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        <label className="text-sm font-medium">Due date and time<input className="input mt-1.5" name="dueDate" type="datetime-local" required defaultValue={toLocalDate(task?.dueDate)} /></label>
        <div className="flex justify-end gap-2 pt-2 sm:col-span-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Saving...' : task ? 'Save changes' : 'Create task'}</button></div>
      </form>
    </div>
  </div>;
}
