import { createSignal, Show } from 'solid-js';
import { A, useLocation } from '@solidjs/router';
import { user, isAuthenticated, logout } from '../stores/authStore';

export default function Navbar() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = createSignal(false);
  const [showRegisterDropdown, setShowRegisterDropdown] = createSignal(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav class="navbar">
      <div class="navbar-container container">
        <A href="/" class="navbar-brand">
          <span class="brand-icon">+</span>
          <span class="brand-text">MedConnect</span>
        </A>

        <button
          class="navbar-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen())}
          aria-label="Toggle navigation"
        >
          <span class="toggle-bar"></span>
          <span class="toggle-bar"></span>
          <span class="toggle-bar"></span>
        </button>

        <div class={`navbar-menu ${mobileMenuOpen() ? 'is-active' : ''}`}>
          <div class="navbar-links">
            <A href="/" class={`navbar-link ${isActive('/') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
              Home
            </A>

            <Show when={!user() || user()?.role === 'patient'}>
              <A href="/doctors" class={`navbar-link ${isActive('/doctors') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                Doctors
              </A>
            </Show>

            <Show when={isAuthenticated()}>
              <Show when={user()?.role === 'patient'}>
                <A href="/patient/dashboard" class={`navbar-link ${isActive('/patient/dashboard') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                  Dashboard
                </A>
              </Show>
              <Show when={user()?.role === 'doctor'}>
                <A href="/doctor/dashboard" class={`navbar-link ${isActive('/doctor/dashboard') ? 'active' : ''}`} onClick={() => setMobileMenuOpen(false)}>
                  Doctor Dashboard
                </A>
              </Show>
            </Show>
          </div>

          <div class="navbar-actions">
            <Show
              when={isAuthenticated()}
              fallback={
                <div class="navbar-auth-buttons">
                  <A href="/login" class="btn btn-secondary" onClick={() => setMobileMenuOpen(false)}>
                    Log In
                  </A>
                  <div class="nav-dropdown-wrapper">
                    <button
                      class="btn btn-primary nav-dropdown-trigger"
                      onClick={() => setShowRegisterDropdown(!showRegisterDropdown())}
                      aria-haspopup="true"
                      aria-expanded={showRegisterDropdown() ? "true" : "false"}
                    >
                      Register
                    </button>
                    <Show when={showRegisterDropdown()}>
                      <div class="nav-dropdown">
                        <A href="/register/patient" class="dropdown-item" onClick={() => { setMobileMenuOpen(false); setShowRegisterDropdown(false); }}>
                          As Patient
                        </A>
                        <A href="/register/doctor" class="dropdown-item" onClick={() => { setMobileMenuOpen(false); setShowRegisterDropdown(false); }}>
                          As Doctor
                        </A>
                      </div>
                    </Show>
                  </div>
                </div>
              }
            >
              <div class="navbar-user-info">
                <span class="user-email">{user()?.email}</span>
                <span class={`user-role-badge badge-${user()?.role}`}>
                  {user()?.role}
                </span>
                <button class="btn btn-danger btn-sm" onClick={() => { logout(); setMobileMenuOpen(false); }}>
                  Log Out
                </button>
              </div>
            </Show>
          </div>
        </div>
      </div>
    </nav>
  );
}
