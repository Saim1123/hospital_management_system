import { A } from '@solidjs/router';
import type { Doctor } from '../types/doctor';

interface DoctorCardProps {
  doctor: Doctor;
}

export default function DoctorCard(props: DoctorCardProps) {
  const getInitials = (name: string) => {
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
    <div class="doctor-card glass-card fade-in">
      <div class="doctor-card-header">
        <div class="avatar avatar-lg">
          {getInitials(props.doctor.full_name)}
        </div>
        <div class="doctor-card-info">
          <h3 class="doctor-card-name">{props.doctor.full_name}</h3>
          <span class="doctor-card-specialization">{props.doctor.specialization}</span>
        </div>
      </div>

      <div class="doctor-card-body">
        {props.doctor.bio && (
          <p class="doctor-card-bio">
            {props.doctor.bio.slice(0, 100)}
            {props.doctor.bio.length > 100 ? '...' : ''}
          </p>
        )}

        <div class="doctor-card-availability">
          <span class="info-label">Available Days:</span>
          <div class="day-chips">
            {getDaysArray(props.doctor.available_days).map((day) => (
              <span class="day-chip">{day}</span>
            ))}
            {getDaysArray(props.doctor.available_days).length === 0 && (
              <span class="muted-text text-sm">Not specified</span>
            )}
          </div>
        </div>

        <div class="doctor-card-time text-sm">
          <span class="info-label">Hours:</span>{' '}
          {props.doctor.available_time_start && props.doctor.available_time_end ? (
            <span>
              {props.doctor.available_time_start.slice(0, 5)} - {props.doctor.available_time_end.slice(0, 5)}
            </span>
          ) : (
            <span class="muted-text">Not specified</span>
          )}
        </div>
      </div>

      <div class="doctor-card-footer">
        <A href={`/doctors/${props.doctor.id}`} class="btn btn-primary btn-full">
          View Profile
        </A>
      </div>
    </div>
  );
}
