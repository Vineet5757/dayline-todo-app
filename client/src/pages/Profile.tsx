import { FormEvent, useState } from 'react';
import { LogOut } from 'lucide-react';
import { PasswordField } from '../components/PasswordField';
import { useNavigate } from 'react-router-dom';
import { api, ApiError } from '../lib/api';
import type { User } from '../lib/types';
import { useAuth } from '../store/auth';
import { useTasks } from '../store/tasks';

export default function Profile() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const clearSession = useAuth((s) => s.clearSession);
  const resetTasks = useTasks((s) => s.reset);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setMessage(''); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const data = await api<{ user: User }>('/users/me', { method: 'PATCH', body: JSON.stringify({ name: form.get('name'), email: form.get('email'), bio: form.get('bio') }) });
      useAuth.setState({ user: data.user }); setMessage('Profile updated');
    } catch (err) { setError((err as ApiError).message || 'Update failed'); }
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setMessage(''); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const data = await api<{ token: string; user: User }>('/users/me/password', { method: 'PUT', body: JSON.stringify({ currentPassword: form.get('currentPassword'), newPassword: form.get('newPassword') }) });
      localStorage.setItem('dayline_token', data.token); useAuth.setState({ user: data.user }); event.currentTarget.reset(); setMessage('Password updated');
    } catch (err) { setError((err as ApiError).message || 'Password update failed'); }
  };

  const logout = async () => {
    if (loggingOut || !window.confirm('Sign out of Dayline?')) return;
    setLoggingOut(true);
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* clear local session even if the server call fails */ }
    clearSession();
    resetTasks();
    setLoggingOut(false);
    navigate('/login', { replace: true });
  };

  return <div className="mx-auto max-w-3xl px-5 py-8 sm:px-8"><div className="flex items-center justify-between"><h1 className="text-3xl font-semibold">Profile</h1><button type="button" className="btn-ghost text-danger" onClick={logout} disabled={loggingOut}><LogOut className="h-4 w-4" />{loggingOut ? 'Signing out...' : 'Sign out'}</button></div>{(message || error) && <p className={`mt-4 rounded-lg px-3 py-2 text-sm ${error ? 'bg-danger/10 text-danger' : 'bg-ok/10 text-ok'}`}>{error || message}</p>}
    <form onSubmit={saveProfile} className="card mt-6 grid gap-4 p-5 sm:grid-cols-2"><label className="text-sm font-medium">Name<input className="input mt-1.5" name="name" defaultValue={user?.name} required /></label><label className="text-sm font-medium">Email<input className="input mt-1.5" name="email" type="email" defaultValue={user?.email} required /></label><label className="text-sm font-medium sm:col-span-2">Bio<textarea className="input mt-1.5 min-h-24" name="bio" defaultValue={user?.bio || ''} maxLength={200} /></label><div className="sm:col-span-2"><button className="btn-primary" type="submit">Save profile</button></div></form>
    <form onSubmit={changePassword} className="card mt-6 grid gap-4 p-5 sm:grid-cols-2"><h2 className="font-semibold sm:col-span-2">Change password</h2><PasswordField label="Current password" name="currentPassword" autoComplete="current-password" required /><PasswordField label="New password" name="newPassword" autoComplete="new-password" required minLength={8} /><div className="sm:col-span-2"><button className="btn-primary" type="submit">Update password</button></div></form>
  </div>;
}
