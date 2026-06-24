from datetime import date, datetime, time

from sqlalchemy.orm import Session

from app.models.appointment import Appointment, AppointmentStatus


def get_appointment(db: Session, appointment_id: int) -> Appointment | None:
    return db.query(Appointment).filter(Appointment.id == appointment_id).first()


def get_appointments_by_patient(db: Session, patient_id: int) -> list[Appointment]:
    return db.query(Appointment).filter(Appointment.patient_id == patient_id).all()


def get_appointments_by_doctor(db: Session, doctor_id: int) -> list[Appointment]:
    return db.query(Appointment).filter(Appointment.doctor_id == doctor_id).all()


def create_appointment(
    db: Session,
    patient_id: int,
    doctor_id: int,
    appointment_date: str | date,
    appointment_time: str | time,
    reason: str | None = None,
) -> Appointment:
    if isinstance(appointment_date, str):
        try:
            appointment_date = datetime.strptime(appointment_date, "%Y-%m-%d").date()
        except ValueError:
            appointment_date = date.today()

    if isinstance(appointment_time, str):
        try:
            h, m = map(int, appointment_time.split(":"))
            appointment_time = time(h, m)
        except ValueError:
            appointment_time = time(12, 0)

    db_appointment = Appointment(
        patient_id=patient_id,
        doctor_id=doctor_id,
        appointment_date=appointment_date,
        appointment_time=appointment_time,
        status=AppointmentStatus.PENDING,
        reason=reason,
    )
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment


def update_appointment_status(
    db: Session, appointment_id: int, status: str
) -> Appointment | None:
    db_appointment = get_appointment(db, appointment_id)
    if not db_appointment:
        return None

    try:
        db_appointment.status = AppointmentStatus(status.lower())
    except ValueError:
        db_appointment.status = AppointmentStatus.PENDING

    db.commit()
    db.refresh(db_appointment)
    return db_appointment


def delete_appointment(db: Session, appointment_id: int) -> bool:
    db_appointment = get_appointment(db, appointment_id)
    if not db_appointment:
        return False
    db.delete(db_appointment)
    db.commit()
    return True
