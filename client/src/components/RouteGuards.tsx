import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../store/auth';

export function RequireAuth() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center text-ink-soft">Loading Dayline...</div>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

export function PublicOnly() {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen grid place-items-center text-ink-soft">Loading Dayline...</div>;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
