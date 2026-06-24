import { createSignal } from 'solid-js';
import { api } from '../lib/api';
import type { Appointment } from '../types/appointment';

export const [appointments, setAppointments] = createSignal<Appointment[]>([]);
export const [loading, setLoading] = createSignal(false);

export async function fetchPatientAppointments(patientId: number): Promise<void> {
  setLoading(true);
  try {
    const res = await api.get<Appointment[]>(`/patients/${patientId}/appointments`);
    setAppointments(res);
  } catch (error) {
    console.error('Failed to fetch patient appointments:', error);
    throw error;
  } finally {
    setLoading(false);
  }
}

export async function fetchDoctorAppointments(doctorId: number): Promise<void> {
  setLoading(true);
  try {
    const res = await api.get<Appointment[]>(`/doctors/${doctorId}/appointments`);
    setAppointments(res);
  } catch (error) {
    console.error('Failed to fetch doctor appointments:', error);
    throw error;
  } finally {
    setLoading(false);
  }
}

export async function bookAppointment(data: {
  doctor_id: number;
  appointment_date: string;
  appointment_time: string;
  reason?: string;
}): Promise<Appointment> {
  setLoading(true);
  try {
    const res = await api.post<Appointment>('/appointments', data);
    return res;
  } catch (error) {
    console.error('Failed to book appointment:', error);
    throw error;
  } finally {
    setLoading(false);
  }
}

export async function updateAppointmentStatus(appointmentId: number, status: string): Promise<void> {
  setLoading(true);
  try {
    const updated = await api.put<Appointment>(`/appointments/${appointmentId}/status`, { status });
    // Update local store state
    setAppointments((prev) =>
      prev.map((appt) => (appt.id === appointmentId ? { ...appt, status: updated.status } : appt))
    );
  } catch (error) {
    console.error('Failed to update appointment status:', error);
    throw error;
  } finally {
    setLoading(false);
  }
}

export async function cancelAppointment(appointmentId: number): Promise<void> {
  setLoading(true);
  try {
    await api.delete(`/appointments/${appointmentId}`);
    // Remove or update locally
    setAppointments((prev) => prev.filter((appt) => appt.id !== appointmentId));
  } catch (error) {
    console.error('Failed to cancel appointment:', error);
    throw error;
  } finally {
    setLoading(false);
  }
}
