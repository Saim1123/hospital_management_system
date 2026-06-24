import { Show } from 'solid-js';
import { updateAppointmentStatus, cancelAppointment } from '../stores/appointmentStore';
import type { Appointment } from '../types/appointment';

interface AppointmentCardProps {
  appointment: Appointment;
  role: 'doctor' | 'patient';
  onAction?: () => void;
}

export default function AppointmentCard(props: AppointmentCardProps) {
  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'badge badge-confirmed';
      case 'cancelled':
        return 'badge badge-cancelled';
      case 'completed':
        return 'badge badge-completed';
      default:
        return 'badge badge-pending';
    }
  };

  const handleStatusUpdate = async (status: string) => {
    if (confirm(`Are you sure you want to mark this appointment as ${status}?`)) {
      try {
        await updateAppointmentStatus(props.appointment.id, status);
        props.onAction?.();
      } catch (err: any) {
        alert(err.message || 'Failed to update status');
      }
    }
  };

  const handleCancelPatient = async () => {
    if (confirm('Are you sure you want to cancel this appointment? This action cannot be undone.')) {
      try {
        await cancelAppointment(props.appointment.id);
        props.onAction?.();
      } catch (err: any) {
        alert(err.message || 'Failed to cancel appointment');
      }
    }
  };

  return (
    <div class="appointment-card glass-card fade-in">
      <div class="appointment-card-header">
        <div class="appt-meta">
          <span class="appt-date">Date: {props.appointment.appointment_date}</span>
          <span class="appt-time">Time: {props.appointment.appointment_time.slice(0, 5)}</span>
        </div>
        <span class={getStatusBadgeClass(props.appointment.status)}>
          {props.appointment.status}
        </span>
      </div>

      <div class="appointment-card-body">
        <Show when={props.role === 'patient'}>
          <div class="info-group-item">
            <span class="info-label">Doctor:</span>{' '}
            <span class="info-value">{props.appointment.doctor_name || 'Dr. Assigned'}</span>
          </div>
          <Show when={props.appointment.doctor_specialization}>
            <div class="info-group-item">
              <span class="info-label">Specialization:</span>{' '}
              <span class="info-value">{props.appointment.doctor_specialization}</span>
            </div>
          </Show>
        </Show>

        <Show when={props.role === 'doctor'}>
          <div class="info-group-item">
            <span class="info-label">Patient:</span>{' '}
            <span class="info-value">{props.appointment.patient_name || 'Patient'}</span>
          </div>
        </Show>

        <Show when={props.appointment.reason}>
          <div class="info-group-item appt-reason-box">
            <span class="info-label">Reason:</span>
            <p class="appt-reason">{props.appointment.reason}</p>
          </div>
        </Show>
      </div>

      <div class="appointment-card-actions">
        <Show when={props.role === 'doctor'}>
          <Show when={props.appointment.status === 'pending'}>
            <div class="action-buttons-row">
              <button
                class="btn btn-primary btn-sm"
                onClick={() => handleStatusUpdate('confirmed')}
              >
                Confirm
              </button>
              <button
                class="btn btn-danger btn-sm btn-outline"
                onClick={() => handleStatusUpdate('cancelled')}
              >
                Reject
              </button>
            </div>
          </Show>

          <Show when={props.appointment.status === 'confirmed'}>
            <div class="action-buttons-row">
              <button
                class="btn btn-success btn-sm"
                onClick={() => handleStatusUpdate('completed')}
              >
                Complete
              </button>
              <button
                class="btn btn-danger btn-sm btn-outline"
                onClick={() => handleStatusUpdate('cancelled')}
              >
                Cancel
              </button>
            </div>
          </Show>
        </Show>

        <Show when={props.role === 'patient'}>
          <Show when={props.appointment.status === 'pending' || props.appointment.status === 'confirmed'}>
            <button
              class="btn btn-danger btn-sm btn-outline"
              onClick={handleCancelPatient}
            >
              Cancel Appointment
            </button>
          </Show>
        </Show>
      </div>
    </div>
  );
}
