import { useEffect, useState } from 'react';
import { LayoutDashboard, ListTodo, LogOut, Moon, Sun, UserRound } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../store/auth';
import { useTasks } from '../store/tasks';
import { Logo } from './Logo';

export function AppShell() {
  const navigate = useNavigate();
  const clearSession = useAuth((s) => s.clearSession);
  const reset = useTasks((s) => s.reset);
  const [dark, setDark] = useState(() => localStorage.getItem('dayline_theme') === 'dark');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('dayline_theme', dark ? 'dark' : 'light');
  }, [dark]);

  const logout = async () => {
    if (loggingOut || !window.confirm('Sign out of Dayline?')) return;
    setLoggingOut(true);
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* local logout remains available */ }
    clearSession();
    reset();
    setLoggingOut(false);
    navigate('/login', { replace: true });
  };

  const nav = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/tasks', label: 'Tasks', icon: ListTodo, end: false },
    { to: '/profile', label: 'Profile', icon: UserRound, end: false },
  ];

  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:flex lg:flex-col bg-side px-4 py-5 text-side-ink">
        <div className="flex items-center gap-2.5 px-2 text-white"><Logo className="h-8 w-8" /><span className="font-display text-xl font-semibold">Dayline</span></div>
        <nav className="mt-8 space-y-1">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? 'bg-white/10 text-white' : 'hover:bg-white/5 hover:text-white'}`}><Icon className="h-[18px] w-[18px]" />{label}</NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-2">
          <button className="icon-btn w-full justify-start px-3 text-side-ink" onClick={() => setDark((v) => !v)}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}<span>{dark ? 'Light mode' : 'Dark mode'}</span></button>
          <button className="icon-btn w-full justify-start px-3 text-side-ink" onClick={logout} disabled={loggingOut}><LogOut className="h-4 w-4" /><span>{loggingOut ? 'Signing out...' : 'Sign out'}</span></button>
        </div>
      </aside>
      <main className="pb-24 lg:pb-0"><Outlet /></main>
      <nav className="fixed bottom-0 left-0 right-0 z-20 grid grid-cols-3 border-t border-line bg-surface px-2 py-2 lg:hidden">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-lg py-1.5 text-xs ${isActive ? 'text-accent' : 'text-ink-soft'}`}><Icon className="h-5 w-5" />{label}</NavLink>
        ))}
      </nav>
    </div>
  );
}
