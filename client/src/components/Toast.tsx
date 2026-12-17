export type ToastState = { message: string; kind?: 'success' | 'error' } | null;

export function Toast({ toast }: { toast: ToastState }) {
  if (!toast) return null;
  return <div className={`fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg lg:bottom-6 ${toast.kind === 'error' ? 'bg-danger text-white' : 'bg-side text-white'}`}>{toast.message}</div>;
}
