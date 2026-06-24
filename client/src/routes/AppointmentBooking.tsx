import { createSignal, onMount, Show } from 'solid-js';
import { useParams, useNavigate, A } from '@solidjs/router';
import { api } from '../lib/api';
import { bookAppointment } from '../stores/appointmentStore';
import type { Doctor } from '../types/doctor';

export default function AppointmentBooking() {
  const params = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = createSignal<Doctor | null>(null);
  const [date, setDate] = createSignal('');
  const [time, setTime] = createSignal('');
  const [reason, setReason] = createSignal('');
  const [loadingDoctor, setLoadingDoctor] = createSignal(true);
  const [error, setError] = createSignal('');
  const [success, setSuccess] = createSignal('');
  const [submitting, setSubmitting] = createSignal(false);

  const getTodayDateString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const fetchDoctor = async () => {
    setLoadingDoctor(true);
    try {
      const res = await api.get<Doctor>(`/doctors/${params.doctorId}`);
      setDoctor(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch doctor details.');
    } finally {
      setLoadingDoctor(false);
    }
  };

  onMount(() => {
    fetchDoctor();
  });

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!date() || !time()) {
      setError('Please select both date and time.');
      return;
    }

    setSubmitting(true);

    try {
      await bookAppointment({
        doctor_id: Number(params.doctorId),
        appointment_date: date(),
        appointment_time: time(),
        reason: reason() || undefined
      });

      setSuccess('Appointment booked successfully! Redirecting to dashboard...');
      setTimeout(() => {
        navigate('/patient/dashboard');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div class="booking-page fade-in page-container">
      <div class="container booking-container">
        <div class="glass-card booking-card">
          <A href={`/doctors/${params.doctorId}`} class="back-link mb-4">
            Back to Profile
          </A>

          {error() && (
            <div class="alert alert-error mt-4">
              <span>Warning: {error()}</span>
            </div>
          )}

          {success() && (
            <div class="alert alert-success mt-4">
              <span>Success: {success()}</span>
            </div>
          )}

          <Show
            when={!loadingDoctor()}
            fallback={
              <div class="spinner-container">
                <div class="spinner"></div>
                <p class="muted-text mt-4">Loading doctor info...</p>
              </div>
            }
          >
            <Show when={doctor()}>
              <div class="booking-header">
                <h2 class="auth-title">Book an Appointment</h2>
                <div class="doctor-brief mt-4">
                  <span class="brief-label">Consulting Doctor:</span>
                  <div class="doctor-brief-details">
                    <span class="brief-name">{doctor()?.full_name}</span>
                    <span class="badge badge-doctor">{doctor()?.specialization}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} class="mt-4">
                <div class="form-row-grid">
                  <div class="form-group">
                    <label class="form-label">Preferred Date *</label>
                    <input
                      type="date"
                      class="form-input"
                      min={getTodayDateString()}
                      value={date()}
                      onInput={(e) => setDate(e.currentTarget.value)}
                      required
                      disabled={submitting()}
                    />
                  </div>

                  <div class="form-group">
                    <label class="form-label">Preferred Time *</label>
                    <input
                      type="time"
                      class="form-input"
                      value={time()}
                      onInput={(e) => setTime(e.currentTarget.value)}
                      required
                      disabled={submitting()}
                    />
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label">Reason for Visit</label>
                  <textarea
                    class="form-textarea"
                    rows="4"
                    placeholder="Briefly describe your symptoms or reason for visit..."
                    value={reason()}
                    onInput={(e) => setReason(e.currentTarget.value)}
                    disabled={submitting()}
                  ></textarea>
                </div>

                <div class="form-actions mt-4">
                  <button
                    type="submit"
                    class="btn btn-primary btn-full"
                    disabled={submitting()}
                  >
                    {submitting() ? 'Booking Appointment...' : 'Confirm Appointment'}
                  </button>
                </div>
              </form>
            </Show>
          </Show>
        </div>
      </div>
    </div>
  );
}
