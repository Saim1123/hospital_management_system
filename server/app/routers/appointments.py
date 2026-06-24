from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.crud import appointment as crud_appointment
from app.dependencies import get_current_doctor, get_current_patient
from app.models.doctor import Doctor
from app.models.patient import Patient
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentOut,
    AppointmentStatusUpdate,
)

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.post("", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
def book_appointment(
    appt_in: AppointmentCreate,
    db: Session = Depends(get_db),
    current_patient: Patient = Depends(get_current_patient),
):
    appt = crud_appointment.create_appointment(
        db=db,
        patient_id=current_patient.id,
        doctor_id=appt_in.doctor_id,
        appointment_date=appt_in.appointment_date,
        appointment_time=appt_in.appointment_time,
        reason=appt_in.reason,
    )
    return AppointmentOut(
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
        doctor_specialization=appt.doctor.specialization if appt.doctor else None,
    )


@router.get("/{appointment_id}", response_model=AppointmentOut)
def get_appointment(appointment_id: int, db: Session = Depends(get_db)):
    appt = crud_appointment.get_appointment(db, appointment_id=appointment_id)
    if not appt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found"
        )
    return AppointmentOut(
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
        doctor_specialization=appt.doctor.specialization if appt.doctor else None,
    )


@router.put("/{appointment_id}/status", response_model=AppointmentOut)
def update_appointment_status(
    appointment_id: int,
    status_in: AppointmentStatusUpdate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor),
):
    appt = crud_appointment.get_appointment(db, appointment_id=appointment_id)
    if not appt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found"
        )

    if appt.doctor_id != current_doctor.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to update status of another doctor's appointments.",
        )

    updated_appt = crud_appointment.update_appointment_status(
        db=db, appointment_id=appointment_id, status=status_in.status
    )
    if not updated_appt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found"
        )
    return AppointmentOut(
        id=updated_appt.id,
        patient_id=updated_appt.patient_id,
        doctor_id=updated_appt.doctor_id,
        appointment_date=str(updated_appt.appointment_date),
        appointment_time=str(updated_appt.appointment_time),
        status=updated_appt.status.value,
        reason=updated_appt.reason,
        created_at=updated_appt.created_at,
        patient_name=updated_appt.patient.full_name if updated_appt.patient else None,
        doctor_name=updated_appt.doctor.full_name if updated_appt.doctor else None,
        doctor_specialization=updated_appt.doctor.specialization
        if updated_appt.doctor
        else None,
    )



@router.delete("/{appointment_id}")
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_patient: Patient = Depends(get_current_patient),
):
    appt = crud_appointment.get_appointment(db, appointment_id=appointment_id)
    if not appt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found"
        )

    if appt.patient_id != current_patient.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to cancel this appointment.",
        )

    deleted = crud_appointment.delete_appointment(db, appointment_id=appointment_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to cancel appointment",
        )
    return {"message": "Appointment successfully cancelled."}
