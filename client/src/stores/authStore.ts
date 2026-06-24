import { createSignal } from 'solid-js';
import { api } from '../lib/api';
import { getToken, setToken, removeToken } from '../lib/auth';
import type { UserWithProfile } from '../types/user';

// Define signals
export const [user, setUser] = createSignal<UserWithProfile | null>(null);
export const [token, setTokenSignal] = createSignal<string | null>(getToken());

// Helper getters
export const isAuthenticated = () => !!token();
export const isDoctor = () => user()?.role === 'doctor';
export const isPatient = () => user()?.role === 'patient';
export const isAdmin = () => user()?.role === 'admin';

export async function fetchMe(): Promise<void> {
  if (!getToken()) return;
  try {
    const userData = await api.get<UserWithProfile>('/auth/me');
    setUser(userData);
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    logout();
  }
}

export async function login(email: string, password: string): Promise<void> {
  try {
    const res = await api.post<{ access_token: string; token_type: string }>('/auth/login', {
      email,
      password,
    });
    setToken(res.access_token);
    setTokenSignal(res.access_token);
    await fetchMe();
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
}

export async function registerUser(data: any): Promise<void> {
  try {
    await api.post<any>('/auth/register', data);
  } catch (error) {
    console.error('Registration failed:', error);
    throw error;
  }
}

export function logout(): void {
  removeToken();
  setTokenSignal(null);
  setUser(null);
  // Redirect to home page
  window.location.href = '/';
}
