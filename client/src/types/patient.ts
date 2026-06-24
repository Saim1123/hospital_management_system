export interface Patient {
  id: number;
  user_id: number;
  full_name: string;
  dob?: string; // "YYYY-MM-DD"
  gender?: string;
  phone?: string;
  address?: string;
  blood_group?: string;
}
