import { createSignal, onMount, For, Show } from 'solid-js';
import { api } from '../lib/api';
import type { Doctor } from '../types/doctor';
import DoctorCard from '../components/DoctorCard';

export default function DoctorList() {
  const [doctorsList, setDoctorsList] = createSignal<Doctor[]>([]);
  const [specialization, setSpecialization] = createSignal('');
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal('');

  const specializations = [
    'Cardiology',
    'Dermatology',
    'Neurology',
    'Orthopedics',
    'Pediatrics',
    'Psychiatry',
    'General Medicine',
    'ENT',
    'Ophthalmology',
    'Gynecology'
  ];

  const fetchDoctors = async (spec?: string) => {
    setLoading(true);
    setError('');
    try {
      const url = spec ? `/doctors?specialization=${spec}` : '/doctors';
      const res = await api.get<Doctor[]>(url);
      setDoctorsList(res);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch doctors list.');
    } finally {
      setLoading(false);
    }
  };

  onMount(() => {
    fetchDoctors();
  });

  const handleFilterChange = (spec: string) => {
    setSpecialization(spec);
    fetchDoctors(spec);
  };

  return (
    <div class="doctor-list-page fade-in page-container">
      <div class="container">
        <div class="list-header text-center">
          <h2 class="section-title">Our Medical Specialists</h2>
          <p class="section-subtitle">
            Find and consult with certified medical experts available for online booking.
          </p>
        </div>

        <div class="filter-bar-wrapper glass-card mb-4">
          <div class="filter-controls">
            <div class="filter-group">
              <label class="form-label" style="margin-bottom: 0;">
                Filter by Specialization:
              </label>
              <select
                class="form-select filter-select"
                value={specialization()}
                onChange={(e) => handleFilterChange(e.currentTarget.value)}
              >
                <option value="">All Specialties</option>
                {specializations.map((spec) => (
                  <option value={spec}>{spec}</option>
                ))}
              </select>
            </div>

            <div class="results-count muted-text text-sm">
              Showing {doctorsList().length} doctor{doctorsList().length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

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
              <p class="muted-text mt-4">Loading doctors list...</p>
            </div>
          }
        >
          <Show
            when={doctorsList().length > 0}
            fallback={
              <div class="glass-card text-center py-5">
                <span style="font-size: 3rem;">Search</span>
                <h3 class="mt-4">No doctors found</h3>
                <p class="muted-text mt-4">Try changing your specialization filter option.</p>
              </div>
            }
          >
            <div class="grid grid-3">
              <For each={doctorsList()}>
                {(doctor) => <DoctorCard doctor={doctor} />}
              </For>
            </div>
          </Show>
        </Show>
      </div>
    </div>
  );
}
