import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="grid min-h-[70vh] place-items-center text-center"><div><p className="text-sm font-medium text-accent">404</p><h1 className="mt-2 text-3xl font-semibold">Page not found</h1><Link className="btn-primary mt-6" to="/">Back to overview</Link></div></div>;
}
