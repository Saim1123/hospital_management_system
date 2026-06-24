import { createSignal, onMount, Show } from 'solid-js';
import { useParams, A } from '@solidjs/router';
import { api } from '../lib/api';
import { user } from '../stores/authStore';
import type { Doctor } from '../types/doctor';

export default function DoctorProfile() {
  const params = useParams();
  const [doctor, setDoctor] = createSignal<Doctor | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal('');

  const fetchDoctor = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<Doctor>(`/doctors/${params.id}`);
      setDoctor(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch doctor details.');
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    fetchDoctor();
  });

  const getInitials = (name?: string) => {
    if (!name) return 'DR';
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const getDaysArray = (daysStr?: string) => {
    if (!daysStr) return [];
    return daysStr.split(',').map((d) => d.trim()).filter(Boolean);
  };

  return (
    <div class="doctor-profile-page fade-in page-container">
      <div class="container">
        {error() && (
          <div class="alert alert-error">
            <span>Warning: {error()}</span>
          </div>
        )}

        <Show
          when={!loading()}
          fallback={
            <div class="spinner-container">
              <div class="spinner"></div>
              <p class="muted-text mt-4">Loading doctor profile...</p>
            </div>
          }
        >
          <Show when={doctor()}>
            <div class="profile-layout grid">
              <div class="glass-card profile-card-main">
                <div class="profile-hero">
                  <div class="avatar avatar-lg" style="width: 96px; height: 96px; font-size: 2rem;">
                    {getInitials(doctor()?.full_name)}
                  </div>
                  <div class="profile-header-info">
                    <h2 class="profile-name">{doctor()?.full_name}</h2>
                    <span class="badge badge-doctor">{doctor()?.specialization}</span>
                  </div>
                </div>

                <div class="profile-section mt-4">
                  <h3 class="profile-sec-title">About</h3>
                  <p class="profile-bio">
                    {doctor()?.bio || 'No biography details provided.'}
                  </p>
                </div>
              </div>

              <div class="glass-card profile-card-sidebar">
                <h3 class="sidebar-title mb-4">Availability Info</h3>

                <div class="sidebar-info-group mb-4">
                  <span class="info-label">Contact Phone:</span>
                  <p class="info-value mt-4">{doctor()?.phone || 'Not provided'}</p>
                </div>

                <div class="sidebar-info-group mb-4">
                  <span class="info-label">Available Days:</span>
                  <div class="day-chips mt-4">
                    {getDaysArray(doctor()?.available_days).map((day) => (
                      <span class="day-chip">{day}</span>
                    ))}
                    {getDaysArray(doctor()?.available_days).length === 0 && (
                      <span class="muted-text">Not specified</span>
                    )}
                  </div>
                </div>

                <div class="sidebar-info-group mb-4">
                  <span class="info-label">Daily Schedule Window:</span>
                  <p class="info-value mt-4">
                    {doctor()?.available_time_start && doctor()?.available_time_end ? (
                      <span class="time-range">
                        {doctor()!.available_time_start!.slice(0, 5)} - {doctor()!.available_time_end!.slice(0, 5)}
                      </span>
                    ) : (
                      <span class="muted-text">Not specified</span>
                    )}
                  </p>
                </div>

                <Show when={!user() || user()?.role === 'patient'}>
                  <div class="sidebar-action mt-4">
                    <A
                      href={`/book-appointment/${doctor()!.id}`}
                      class="btn btn-primary btn-full"
                    >
                      Book Appointment
                    </A>
                  </div>
                </Show>
              </div>
            </div>
          </Show>
        </Show>
      </div>
    </div>
  );
}
