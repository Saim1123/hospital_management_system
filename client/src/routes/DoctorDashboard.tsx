import { createSignal, onMount, For, Show } from 'solid-js';
import { user } from '../stores/authStore';
import { appointments, fetchDoctorAppointments } from '../stores/appointmentStore';
import AppointmentCard from '../components/AppointmentCard';

export default function DoctorDashboard() {
  const [filter, setFilter] = createSignal('all');
  const [loadingLocal, setLoadingLocal] = createSignal(true);
  const [error, setError] = createSignal('');

  const loadData = async () => {
    setError('');
    const doctorId = user()?.doctor?.id;
    if (!doctorId) {
      setError('Doctor profile not found.');
      setLoadingLocal(false);
      return;
    }

    setLoadingLocal(true);
    try {
      await fetchDoctorAppointments(doctorId);
    } catch (err: any) {
      setError(err.message || 'Failed to load appointments.');
    } finally {
      setLoadingLocal(false);
    }
  };

  onMount(() => {
    loadData();
  });

  const getStats = () => {
    const allAppts = appointments();
    return {
      total: allAppts.length,
      pending: allAppts.filter((a) => a.status.toLowerCase() === 'pending').length,
      confirmed: allAppts.filter((a) => a.status.toLowerCase() === 'confirmed').length,
      completed: allAppts.filter((a) => a.status.toLowerCase() === 'completed').length,
    };
  };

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
              {user()?.doctor?.full_name ? user()?.doctor?.full_name.slice(0, 2).toUpperCase() : 'DR'}
            </div>
            <div class="profile-brief-text">
              <span class="welcome-text">Doctor Portal,</span>
              <h2 class="patient-name">{user()?.doctor?.full_name}</h2>
              <p class="muted-text text-sm mt-4">
                Specialty: <span class="badge badge-doctor">{user()?.doctor?.specialization}</span>
              </p>
            </div>
          </div>
        </div>

        {error() && (
          <div class="alert alert-error">
            <span>Warning: {error()}</span>
          </div>
        )}

        <div class="stats-grid grid mb-4">
          <div class="glass-card stat-item-card">
            <span class="stat-item-label">Total Bookings</span>
            <span class="stat-item-val">{getStats().total}</span>
          </div>
          <div class="glass-card stat-item-card pending">
            <span class="stat-item-label">Pending</span>
            <span class="stat-item-val">{getStats().pending}</span>
          </div>
          <div class="glass-card stat-item-card confirmed">
            <span class="stat-item-label">Confirmed</span>
            <span class="stat-item-val">{getStats().confirmed}</span>
          </div>
          <div class="glass-card stat-item-card completed">
            <span class="stat-item-label">Completed</span>
            <span class="stat-item-val">{getStats().completed}</span>
          </div>
        </div>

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
              <p class="muted-text mt-4">Loading appointments schedule...</p>
            </div>
          }
        >
          <Show
            when={filteredAppointments().length > 0}
            fallback={
              <div class="glass-card text-center py-5">
                <span style="font-size: 3rem;">Calendar</span>
                <h3 class="mt-4">No appointments schedule</h3>
                <p class="muted-text mt-4">No patient has booked an appointment matching "{filter()}" status yet.</p>
              </div>
            }
          >
            <div class="appointments-list-grid">
              <For each={filteredAppointments()}>
                {(appt) => (
                  <AppointmentCard
                    appointment={appt}
                    role="doctor"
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
