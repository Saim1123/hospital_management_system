from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.crud import appointment as crud_appointment
from app.crud import doctor as crud_doctor
from app.dependencies import get_current_doctor
from app.models.doctor import Doctor
from app.schemas.appointment import AppointmentOut
from app.schemas.doctor import DoctorOut, DoctorUpdate

router = APIRouter(prefix="/doctors", tags=["Doctors"])


@router.get("", response_model=list[DoctorOut])
def list_doctors(specialization: Optional[str] = None, db: Session = Depends(get_db)):
    doctors = crud_doctor.get_doctors(db, specialization=specialization)

    formatted_doctors = []
    for d in doctors:
        formatted_doctors.append(
            DoctorOut(
                id=d.id,
                user_id=d.user_id,
                full_name=d.full_name,
                specialization=d.specialization,
                phone=d.phone,
                bio=d.bio,
                available_days=d.available_days,
                available_time_start=str(d.available_time_start)
                if d.available_time_start
                else None,
                available_time_end=str(d.available_time_end)
                if d.available_time_end
                else None,
            )
        )
    return formatted_doctors


@router.get("/{doctor_id}", response_model=DoctorOut)
def get_doctor(doctor_id: int, db: Session = Depends(get_db)):
    d = crud_doctor.get_doctor(db, doctor_id=doctor_id)
    if not d:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
        )
    return DoctorOut(
        id=d.id,
        user_id=d.user_id,
        full_name=d.full_name,
        specialization=d.specialization,
        phone=d.phone,
        bio=d.bio,
        available_days=d.available_days,
        available_time_start=str(d.available_time_start)
        if d.available_time_start
        else None,
        available_time_end=str(d.available_time_end) if d.available_time_end else None,
    )


@router.put("/{doctor_id}", response_model=DoctorOut)
def update_doctor(
    doctor_id: int,
    doctor_in: DoctorUpdate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    if current_doctor.id != doctor_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own profile.",
        )

    updated_data = doctor_in.model_dump(exclude_unset=True)
    d = crud_doctor.update_doctor(db, doctor_id=doctor_id, data=updated_data)
    if not d:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
        )
    return DoctorOut(
        id=d.id,
        user_id=d.user_id,
        full_name=d.full_name,
        specialization=d.specialization,
        phone=d.phone,
        bio=d.bio,
        available_days=d.available_days,
        available_time_start=str(d.available_time_start)
        if d.available_time_start
        else None,
        available_time_end=str(d.available_time_end) if d.available_time_end else None,
    )


@router.get("/{doctor_id}/appointments", response_model=list[AppointmentOut])
def get_doctor_appointments(
    doctor_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    if current_doctor.id != doctor_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own appointments.",
        )

    appointments = crud_appointment.get_appointments_by_doctor(db, doctor_id=doctor_id)
    out = []
    for appt in appointments:
        out.append(
            AppointmentOut(
                id=appt.id,
                patient_id=appt.patient_id,
                doctor_id=appt.doctor_id,
                appointment_date=str(appt.appointment_date),
                appointment_time=str(appt.appointment_time),
                status=appt.status.value,
                reason=appt.reason,
                created_at=appt.created_at,
                patient_name=appt.patient.full_name if appt.patient else None,
                doctor_name=appt.doctor.full_name if appt.doctor else None,
                doctor_specialization=appt.doctor.specialization
                if appt.doctor
                else None,
            )
        )
    return out
