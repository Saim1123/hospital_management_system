import { createSignal } from 'solid-js';
import { A, useNavigate } from '@solidjs/router';
import { registerUser } from '../stores/authStore';

export default function RegisterPatient() {
  const navigate = useNavigate();
  const [email, setEmail] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [fullName, setFullName] = createSignal('');
  const [dob, setDob] = createSignal('');
  const [gender, setGender] = createSignal('');
  const [phone, setPhone] = createSignal('');
  const [address, setAddress] = createSignal('');
  const [bloodGroup, setBloodGroup] = createSignal('');
  const [error, setError] = createSignal('');
  const [success, setSuccess] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email() || !password() || !fullName()) {
      setError('Please fill in email, password, and full name.');
      return;
    }

    setSubmitting(true);

    try {
      await registerUser({
        email: email(),
        password: password(),
        role: 'patient',
        full_name: fullName(),
        dob: dob() || null,
        gender: gender() || null,
        phone: phone() || null,
        address: address() || null,
        blood_group: bloodGroup() || null,
      });

      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div class="register-page fade-in page-container">
      <div class="container register-container">
        <div class="glass-card register-card">
          <div class="auth-header text-center">
            <span class="auth-icon">+</span>
            <h2 class="auth-title mt-4">Patient Registration</h2>
            <p class="muted-text text-sm mb-4">Create your secure health profile to schedule visits</p>
          </div>

          {error() && (
            <div class="alert alert-error">
              <span>Warning: {error()}</span>
            </div>
          )}

          {success() && (
            <div class="alert alert-success">
              <span>Success: {success()}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div class="form-row-grid">
              <div class="form-group">
                <label class="form-label">Full Name *</label>
                <input
                  type="text"
                  class="form-input"
                  placeholder="John Doe"
                  value={fullName()}
                  onInput={(e) => setFullName(e.currentTarget.value)}
                  required
                  disabled={submitting()}
                />
              </div>

              <div class="form-group">
                <label class="form-label">Email Address *</label>
                <input
                  type="email"
                  class="form-input"
                  placeholder="john@example.com"
                  value={email()}
                  onInput={(e) => setEmail(e.currentTarget.value)}
                  required
                  disabled={submitting()}
                />
              </div>
            </div>

            <div class="form-row-grid">
              <div class="form-group">
                <label class="form-label">Password *</label>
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

              <div class="form-group">
                <label class="form-label">Phone Number</label>
                <input
                  type="tel"
                  class="form-input"
                  placeholder="+1 (555) 000-0000"
                  value={phone()}
                  onInput={(e) => setPhone(e.currentTarget.value)}
                  disabled={submitting()}
                />
              </div>
            </div>

            <div class="form-row-grid-3">
              <div class="form-group">
                <label class="form-label">Date of Birth</label>
                <input
                  type="date"
                  class="form-input"
                  value={dob()}
                  onInput={(e) => setDob(e.currentTarget.value)}
                  disabled={submitting()}
                />
              </div>

              <div class="form-group">
                <label class="form-label">Gender</label>
                <select
                  class="form-select"
                  value={gender()}
                  onChange={(e) => setGender(e.currentTarget.value)}
                  disabled={submitting()}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Blood Group</label>
                <select
                  class="form-select"
                  value={bloodGroup()}
                  onChange={(e) => setBloodGroup(e.currentTarget.value)}
                  disabled={submitting()}
                >
                  <option value="">Select Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Residential Address</label>
              <textarea
                class="form-textarea"
                rows="3"
                placeholder="123 Health Ave, Apt 4B, Wellness City"
                value={address()}
                onInput={(e) => setAddress(e.currentTarget.value)}
                disabled={submitting()}
              ></textarea>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-full mt-4"
              disabled={submitting()}
            >
              {submitting() ? 'Creating Account...' : 'Register as Patient'}
            </button>
          </form>

          <div class="auth-footer text-center mt-4">
            <p class="text-sm muted-text">
              Already have an account?{' '}
              <A href="/login" class="text-gradient-teal font-semibold">
                Log In
              </A>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
