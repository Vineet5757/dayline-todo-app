import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordField } from '../components/PasswordField';
import { api, ApiError } from '../lib/api';
import type { User } from '../lib/types';
import { useAuth } from '../store/auth';

export default function Login() {
  const navigate = useNavigate();
  const setSession = useAuth((s) => s.setSession);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const data = await api<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.get('email'), password: form.get('password') }) });
      setSession(data.token, data.user); navigate('/');
    } catch (err) { setError((err as ApiError).message || 'Sign-in failed'); }
    finally { setBusy(false); }
  };

  return <AuthLayout title="Welcome back" subtitle="Sign in to your private task list."><form onSubmit={submit} className="space-y-4">
    <label className="block text-sm font-medium">Email<input className="input mt-1.5" name="email" type="email" required autoComplete="email" /></label>
    <PasswordField label="Password" name="password" autoComplete="current-password" required />
    {error && <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
    <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
    <p className="text-center text-sm text-ink-soft">New here? <Link className="font-medium text-accent" to="/register">Create an account</Link></p>
  </form></AuthLayout>;
}
