import { getToken, removeToken } from './auth';

const BASE_URL = 'http://localhost:8000';

async function request<T>(
  method: string,
  path: string,
  body?: any,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  
  const headers = new Headers(options.headers);
  
  // Attach token if present
  const token = getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  // Set JSON headers if sending body
  if (body && !(body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    options.body = JSON.stringify(body);
  } else if (body instanceof FormData) {
    options.body = body;
  }
  
  options.method = method;
  options.headers = headers;

  const response = await fetch(url, options);

  if (response.status === 401) {
    removeToken();
    // Redirect to login page programmatically if possible (by altering location.href)
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    throw new Error('Unauthorized');
  }

  if (!response.ok) {
    let errorMessage = 'An error occurred';
    try {
      const errorData = await response.json();
      errorMessage = errorData.detail || errorData.message || errorMessage;
    } catch {
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  // Parse empty response
  if (response.status === 204) {
    return {} as T;
  }

  try {
    return await response.json() as T;
  } catch {
    return {} as T;
  }
}

export const api = {
  get: <T>(path: string, options?: RequestInit) => request<T>('GET', path, undefined, options),
  post: <T>(path: string, body?: any, options?: RequestInit) => request<T>('POST', path, body, options),
  put: <T>(path: string, body?: any, options?: RequestInit) => request<T>('PUT', path, body, options),
  delete: <T>(path: string, options?: RequestInit) => request<T>('DELETE', path, undefined, options),
};
