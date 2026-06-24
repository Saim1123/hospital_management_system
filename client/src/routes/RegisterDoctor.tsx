import { createSignal } from 'solid-js';
import { A, useNavigate } from '@solidjs/router';
import { registerUser } from '../stores/authStore';

export default function RegisterDoctor() {
  const navigate = useNavigate();
  const [email, setEmail] = createSignal('');
  const [password, setPassword] = createSignal('');
  const [fullName, setFullName] = createSignal('');
  const [specialization, setSpecialization] = createSignal('');
  const [phone, setPhone] = createSignal('');
  const [bio, setBio] = createSignal('');
  const [timeStart, setTimeStart] = createSignal('');
  const [timeEnd, setTimeEnd] = createSignal('');
  const [selectedDays, setSelectedDays] = createSignal<string[]>([]);
  const [error, setError] = createSignal('');
  const [success, setSuccess] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);

  const daysList = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (day: string) => {
    if (selectedDays().includes(day)) {
      setSelectedDays(selectedDays().filter((d) => d !== day));
    } else {
      setSelectedDays([...selectedDays(), day]);
    }
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email() || !password() || !fullName() || !specialization()) {
      setError('Please fill in all required fields (*).');
      return;
    }

    if (selectedDays().length === 0) {
      setError('Please select at least one available day.');
      return;
    }

    setSubmitting(true);

    const sortedDays = daysList.filter((d) => selectedDays().includes(d));

    try {
      await registerUser({
        email: email(),
        password: password(),
        role: 'doctor',
        full_name: fullName(),
        specialization: specialization(),
        phone: phone() || null,
        bio: bio() || null,
        available_days: sortedDays.join(','),
        available_time_start: timeStart() || null,
        available_time_end: timeEnd() || null,
      });

      setSuccess('Doctor profile created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please check your inputs.');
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
            <h2 class="auth-title mt-4">Doctor Registration</h2>
            <p class="muted-text text-sm mb-4">Create your professional profile to manage appointments</p>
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
                  placeholder="Dr. Jane Smith"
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
                  placeholder="doctor@medconnect.com"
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
                <label class="form-label">Specialization *</label>
                <select
                  class="form-select"
                  value={specialization()}
                  onChange={(e) => setSpecialization(e.currentTarget.value)}
                  required
                  disabled={submitting()}
                >
                  <option value="">Select Specialization</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Psychiatry">Psychiatry</option>
                  <option value="General Medicine">General Medicine</option>
                  <option value="ENT">ENT</option>
                  <option value="Ophthalmology">Ophthalmology</option>
                  <option value="Gynecology">Gynecology</option>
                </select>
              </div>
            </div>

            <div class="form-row-grid">
              <div class="form-group">
                <label class="form-label">Contact Phone</label>
                <input
                  type="tel"
                  class="form-input"
                  placeholder="+1 (555) 000-0000"
                  value={phone()}
                  onInput={(e) => setPhone(e.currentTarget.value)}
                  disabled={submitting()}
                />
              </div>

              <div class="form-group">
                <div class="form-row-grid" style="gap: 12px; margin-bottom: 0;">
                  <div>
                    <label class="form-label">Available From</label>
                    <input
                      type="time"
                      class="form-input"
                      value={timeStart()}
                      onInput={(e) => setTimeStart(e.currentTarget.value)}
                      disabled={submitting()}
                    />
                  </div>
                  <div>
                    <label class="form-label">Available To</label>
                    <input
                      type="time"
                      class="form-input"
                      value={timeEnd()}
                      onInput={(e) => setTimeEnd(e.currentTarget.value)}
                      disabled={submitting()}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Available Days *</label>
              <div class="days-checkboxes-row">
                {daysList.map((day) => (
                  <button
                    type="button"
                    class={`day-checkbox-btn ${selectedDays().includes(day) ? 'checked' : ''}`}
                    onClick={() => toggleDay(day)}
                    disabled={submitting()}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Short Biography</label>
              <textarea
                class="form-textarea"
                rows="4"
                placeholder="Share your experience, clinical philosophy, and qualifications..."
                value={bio()}
                onInput={(e) => setBio(e.currentTarget.value)}
                disabled={submitting()}
              ></textarea>
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-full mt-4"
              disabled={submitting()}
            >
              {submitting() ? 'Registering...' : 'Register as Doctor'}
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
