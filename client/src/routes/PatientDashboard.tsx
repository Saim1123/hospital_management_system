import { createSignal, onMount, For, Show } from 'solid-js';
import { user } from '../stores/authStore';
import { appointments, fetchPatientAppointments } from '../stores/appointmentStore';
import AppointmentCard from '../components/AppointmentCard';

export default function PatientDashboard() {
  const [filter, setFilter] = createSignal('all');
  const [loadingLocal, setLoadingLocal] = createSignal(true);
  const [error, setError] = createSignal('');

  const loadData = async () => {
    setError('');
    const patientId = user()?.patient?.id;
    if (!patientId) {
      setError('Patient profile not found.');
      setLoadingLocal(false);
      return;
    }

    setLoadingLocal(true);
    try {
      await fetchPatientAppointments(patientId);
    } catch (err: any) {
      setError(err.message || 'Failed to load appointments.');
    } finally {
      setLoadingLocal(false);
    }
  };

  onMount(() => {
    loadData();
  });

  const filteredAppointments = () => {
    const allAppts = appointments();
    if (filter() === 'all') return allAppts;
    return allAppts.filter(
      (appt) => appt.status.toLowerCase() === filter().toLowerCase()
    );
  };

  const getFilterBtnClass = (status: string) => {
    return `filter-btn ${filter() === status ? 'active' : ''}`;
  };

  return (
    <div class="dashboard-page fade-in page-container">
      <div class="container">
        <div class="dashboard-header glass-card mb-4">
          <div class="header-profile-brief">
            <div class="avatar avatar-lg" style="width: 72px; height: 72px; font-size: 1.5rem;">
              {user()?.patient?.full_name ? user()?.patient?.full_name.slice(0, 2).toUpperCase() : 'PT'}
            </div>
            <div class="profile-brief-text">
              <span class="welcome-text">Welcome back,</span>
              <h2 class="patient-name">{user()?.patient?.full_name}</h2>
              <p class="muted-text text-sm mt-4">
                Blood Group: <span class="badge badge-patient">{user()?.patient?.blood_group || 'Not set'}</span>
              </p>
            </div>
          </div>
        </div>

        {error() && (
          <div class="alert alert-error">
            <span>Warning: {error()}</span>
          </div>
        )}

        <div class="dashboard-filters glass-card mb-4">
          <div class="filter-buttons">
            <button class={getFilterBtnClass('all')} onClick={() => setFilter('all')}>All</button>
            <button class={getFilterBtnClass('pending')} onClick={() => setFilter('pending')}>Pending</button>
            <button class={getFilterBtnClass('confirmed')} onClick={() => setFilter('confirmed')}>Confirmed</button>
            <button class={getFilterBtnClass('completed')} onClick={() => setFilter('completed')}>Completed</button>
            <button class={getFilterBtnClass('cancelled')} onClick={() => setFilter('cancelled')}>Cancelled</button>
          </div>
        </div>

        <Show
          when={!loadingLocal()}
          fallback={
            <div class="spinner-container">
              <div class="spinner"></div>
              <p class="muted-text mt-4">Loading your appointments...</p>
            </div>
          }
        >
          <Show
            when={filteredAppointments().length > 0}
            fallback={
              <div class="glass-card text-center py-5">
                <span style="font-size: 3rem;">Calendar</span>
                <h3 class="mt-4">No appointments found</h3>
                <p class="muted-text mt-4">You have no appointments matching the "{filter()}" filter status.</p>
              </div>
            }
          >
            <div class="appointments-list-grid">
              <For each={filteredAppointments()}>
                {(appt) => (
                  <AppointmentCard
                    appointment={appt}
                    role="patient"
                    onAction={loadData}
                  />
                )}
              </For>
            </div>
          </Show>
        </Show>
      </div>
    </div>
  );
}
