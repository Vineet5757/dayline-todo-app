export type ApiError = { message: string; errors?: { path: string; message: string }[] };

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('dayline_token');
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`/api${path}`, { ...options, headers });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({ message: 'Something went wrong' })) as T & ApiError;
  if (!response.ok) {
    if (response.status === 401) unauthorizedHandler?.();
    throw data;
  }
  return data;
}
