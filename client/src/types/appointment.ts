export interface Appointment {
  id: number;
  patient_id: number;
  doctor_id: number;
  appointment_date: string; // "YYYY-MM-DD"
  appointment_time: string; // "HH:MM:SS" or "HH:MM"
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  reason?: string;
  created_at: string;
  
  // Nested/flat info from backend response
  doctor_name?: string;
  patient_name?: string;
  doctor_specialization?: string;
}
