from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.crud import patient as crud_patient
from app.crud import appointment as crud_appointment
from app.schemas.patient import PatientOut, PatientUpdate
from app.schemas.appointment import AppointmentOut
from app.models.patient import Patient
from app.dependencies import get_current_patient

router = APIRouter(prefix="/patients", tags=["Patients"])

@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    p = crud_patient.get_patient(db, patient_id=patient_id)
    if not p:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    return PatientOut(
        id=p.id,
        user_id=p.user_id,
        full_name=p.full_name,
        dob=str(p.dob) if p.dob else None,
        gender=p.gender,
        phone=p.phone,
        address=p.address,
        blood_group=p.blood_group
    )

@router.put("/{patient_id}", response_model=PatientOut)
def update_patient(
    patient_id: int,
    patient_in: PatientUpdate,
    db: Session = Depends(get_db),
    current_patient: Patient = Depends(get_current_patient)
):
    if current_patient.id != patient_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own profile."
        )

    updated_data = patient_in.model_dump(exclude_unset=True)
    p = crud_patient.update_patient(db, patient_id=patient_id, data=updated_data)
    if not p:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    return PatientOut(
        id=p.id,
        user_id=p.user_id,
        full_name=p.full_name,
        dob=str(p.dob) if p.dob else None,
        gender=p.gender,
        phone=p.phone,
        address=p.address,
        blood_group=p.blood_group
    )

@router.get("/{patient_id}/appointments", response_model=list[AppointmentOut])
def get_patient_appointments(
    patient_id: int,
    db: Session = Depends(get_db),
    current_patient: Patient = Depends(get_current_patient)
):
    if current_patient.id != patient_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own appointments."
        )

    appointments = crud_appointment.get_appointments_by_patient(db, patient_id=patient_id)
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
                doctor_specialization=appt.doctor.specialization if appt.doctor else None
            )
        )
    return out
