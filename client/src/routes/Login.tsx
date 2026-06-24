import { createSignal } from 'solid-js';
import { A, useNavigate } from '@solidjs/router';
import { login, user } from '../stores/authStore';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [error, setError] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!email() || !password()) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await login(email(), password());

      const currentUser = user();
      if (currentUser) {
        if (currentUser.role === 'patient') {
          navigate('/patient/dashboard');
        } else if (currentUser.role === 'doctor') {
          navigate('/doctor/dashboard');
        } else {
          navigate('/');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Incorrect email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div class="login-page fade-in page-container">
      <div class="container auth-container">
        <div class="glass-card auth-card">
          <div class="auth-header text-center">
            <span class="auth-icon">+</span>
            <h2 class="auth-title mt-4">Welcome Back</h2>
            <p class="muted-text text-sm mb-4">Log in to manage your health schedule</p>
          </div>

          {error() && (
            <div class="alert alert-error">
              <span>Warning: {error()}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input
                type="email"
                class="form-input"
                placeholder="you@example.com"
                value={email()}
                onInput={(e) => setEmail(e.currentTarget.value)}
                required
                disabled={submitting()}
              />
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <input
                type="password"
                class="form-input"
                placeholder="********"
                value={password()}
                onInput={(e) => setPassword(e.currentTarget.value)}
                required
                disabled={submitting()}
              />
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-full mt-4"
              disabled={submitting()}
            >
              {submitting() ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <div class="auth-footer text-center mt-4">
            <p class="text-sm muted-text">
              Don't have an account yet?
            </p>
            <div class="register-links mt-4">
              <A href="/register/patient" class="btn btn-secondary btn-sm mr-2">
                Register as Patient
              </A>
              <A href="/register/doctor" class="btn btn-secondary btn-sm">
                Register as Doctor
              </A>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
