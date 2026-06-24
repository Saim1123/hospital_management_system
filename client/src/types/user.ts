import type { Doctor } from './doctor';
import type { Patient } from './patient';

export interface User {
  id: number;
  email: string;
  role: 'doctor' | 'patient' | 'admin';
  created_at: string;
}

export interface UserWithProfile extends User {
  doctor?: Doctor;
  patient?: Patient;
}
