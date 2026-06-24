import { A } from '@solidjs/router';
import { isAuthenticated, user } from '../stores/authStore';
import { Show } from 'solid-js';

export default function Landing() {
  return (
    <div class="landing-page">
      {/* Hero */}
      <section class="hero-section">
        <div class="container hero-container">
          <div class="hero-content">
            <h1 class="hero-title">
              Healthcare made<br />
              <span class="hero-title-accent">simple and clear.</span>
            </h1>
            <p class="hero-description">
              MedConnect helps patients and doctors manage appointments without visual noise or cluttered interactions.
            </p>
            <div class="hero-actions">
              <Show
                when={isAuthenticated()}
                fallback={
                  <>
                    <A href="/register/patient" class="btn btn-primary">
                      Get Started as Patient
                    </A>
                    <A href="/register/doctor" class="btn btn-secondary">
                      Join as Doctor
                    </A>
                  </>
                }
              >
                <Show
                  when={user()?.role === 'doctor'}
                  fallback={
                    <A href="/doctors" class="btn btn-primary">
                      Book an Appointment
                    </A>
                  }
                >
                  <A href="/doctor/dashboard" class="btn btn-primary">
                    Go to Doctor Dashboard
                  </A>
                </Show>
              </Show>
            </div>
          </div>

          <div class="hero-visual">
            <div class="hero-emblem">
              <div class="hero-cross" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section class="stats-section">
        <div class="container stats-container">
          <div class="stat-card">
            <h3 class="stat-number">500+</h3>
            <p class="stat-label">Certified Doctors</p>
          </div>
          <div class="stat-card">
            <h3 class="stat-number">10k+</h3>
            <p class="stat-label">Happy Patients</p>
          </div>
          <div class="stat-card">
            <h3 class="stat-number">50k+</h3>
            <p class="stat-label">Successful Visits</p>
          </div>
          <div class="stat-card">
            <h3 class="stat-number">98%</h3>
            <p class="stat-label">Satisfaction Rate</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section class="features-section">
        <div class="container">
          <h2 class="section-title">Why MedConnect?</h2>
          <p class="section-subtitle">
            A professional medical experience for patients and doctors alike.
          </p>

          <div class="grid grid-3">
            <div class="glass-card feature-card">
              <div class="feature-icon-wrapper">01</div>
              <h3 class="feature-card-title">Expert Specialists</h3>
              <p class="feature-card-desc">
                Consult with trained doctors across specialties like cardiology, dermatology, pediatrics, and more.
              </p>
            </div>

            <div class="glass-card feature-card">
              <div class="feature-icon-wrapper">02</div>
              <h3 class="feature-card-title">Easy Scheduling</h3>
              <p class="feature-card-desc">
                Check availability, book appointments, and manage your visit flow without extra steps.
              </p>
            </div>

            <div class="glass-card feature-card">
              <div class="feature-icon-wrapper">03</div>
              <h3 class="feature-card-title">Secure &amp; Confidential</h3>
              <p class="feature-card-desc">
                Your medical information stays organized and protected inside one focused workflow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section class="how-it-works">
        <div class="container">
          <h2 class="section-title">How It Works</h2>
          <p class="section-subtitle">Three simple steps to move from sign-up to appointment.</p>

          <div class="steps-row">
            <div class="step-card">
              <div class="step-number">1</div>
              <h4>Create Account</h4>
              <p>Register as a patient or doctor and complete your profile details.</p>
            </div>
            <div class="step-line" />
            <div class="step-card">
              <div class="step-number">2</div>
              <h4>Find a Doctor</h4>
              <p>Browse verified doctors and filter by the specialty you need.</p>
            </div>
            <div class="step-line" />
            <div class="step-card">
              <div class="step-number">3</div>
              <h4>Book Session</h4>
              <p>Pick a suitable date and time slot, then confirm the visit.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section class="cta-banner">
        <div class="container">
          <div class="glass-card cta-container">
            <h2>Ready to prioritize your health?</h2>
            <p>Join thousands of users who trust MedConnect for a simpler booking experience.</p>
            <div class="cta-actions">
              <Show when={!isAuthenticated()}>
                <A href="/register/patient" class="btn btn-primary">
                  Register as Patient
                </A>
                <A href="/login" class="btn btn-secondary">
                  Log In
                </A>
              </Show>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .hero-title-accent { color: var(--green); }
        .landing-page { padding-bottom: 0; }
      `}</style>
    </div>
  );
}
