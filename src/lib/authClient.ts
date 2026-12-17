export const SESSION_TOKEN_STORAGE_KEY = 'dashamarg_session_token';

export async function getActiveBearerToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const sessionToken = window.localStorage.getItem(SESSION_TOKEN_STORAGE_KEY);
  return sessionToken && sessionToken.trim() ? sessionToken.trim() : null;
}

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const token = await getActiveBearerToken();
  const headers = new Headers(init.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
