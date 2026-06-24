import { Show } from 'solid-js';
import { Navigate } from '@solidjs/router';
import { user, isAuthenticated, token } from '../stores/authStore';

interface ProtectedRouteProps {
  role?: 'doctor' | 'patient';
  children: any;
}

export default function ProtectedRoute(props: ProtectedRouteProps) {
  // If there's a token in local storage, but user is null, we are fetching user data
  const isFetchingUser = () => !!token() && !user();

  return (
    <Show 
      when={!isFetchingUser()} 
      fallback={
        <div class="spinner-container">
          <div class="spinner"></div>
          <p class="muted-text mt-4">Loading your profile...</p>
        </div>
      }
    >
      <Show when={isAuthenticated()} fallback={<Navigate href="/login" />}>
        <Show 
          when={!props.role || user()?.role === props.role} 
          fallback={<Navigate href="/" />}
        >
          {props.children}
        </Show>
      </Show>
    </Show>
  );
}
