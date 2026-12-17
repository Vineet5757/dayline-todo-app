import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/AuthLayout';
import { PasswordField } from '../components/PasswordField';
import { api, ApiError } from '../lib/api';
import type { User } from '../lib/types';
import { useAuth } from '../store/auth';

export default function Register() {
  const navigate = useNavigate();
  const setSession = useAuth((s) => s.setSession);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const data = await api<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ name: form.get('name'), email: form.get('email'), password: form.get('password') }) });
      setSession(data.token, data.user); navigate('/');
    } catch (err) { setError((err as ApiError).message || 'Registration failed'); }
    finally { setBusy(false); }
  };

  return <AuthLayout title="Create account" subtitle="Your tasks stay private to you."><form onSubmit={submit} className="space-y-4">
    <label className="block text-sm font-medium">Name<input className="input mt-1.5" name="name" required minLength={2} autoComplete="name" /></label>
    <label className="block text-sm font-medium">Email<input className="input mt-1.5" name="email" type="email" required autoComplete="email" /></label>
    <PasswordField label="Password" name="password" autoComplete="new-password" required minLength={8} hint="8+ characters, including a letter and number" />
    {error && <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}
    <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
    <p className="text-center text-sm text-ink-soft">Already registered? <Link className="font-medium text-accent" to="/login">Sign in</Link></p>
  </form></AuthLayout>;
}
