export interface Doctor {
  id: number;
  user_id: number;
  full_name: string;
  specialization: string;
  phone?: string;
  bio?: string;
  available_days?: string; // Comma-separated: "Mon,Tue,Wed"
  available_time_start?: string; // "HH:MM:SS" or "HH:MM"
  available_time_end?: string; // "HH:MM:SS" or "HH:MM"
}
