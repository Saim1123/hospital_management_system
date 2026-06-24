from sqlalchemy.orm import Session
from datetime import time
from app.models.doctor import Doctor

def get_doctors(db: Session, specialization: str | None = None) -> list[Doctor]:
    query = db.query(Doctor)
    if specialization:
        query = query.filter(Doctor.specialization.ilike(specialization))
    return query.all()

def get_doctor(db: Session, doctor_id: int) -> Doctor | None:
    return db.query(Doctor).filter(Doctor.id == doctor_id).first()

def get_doctor_by_user_id(db: Session, user_id: int) -> Doctor | None:
    return db.query(Doctor).filter(Doctor.user_id == user_id).first()

def create_doctor(db: Session, user_id: int, full_name: str, specialization: str, **kwargs) -> Doctor:
    time_start = kwargs.get("available_time_start")
    if isinstance(time_start, str) and time_start:
        try:
            h, m = map(int, time_start.split(":"))
            time_start = time(h, m)
        except ValueError:
            time_start = None

    time_end = kwargs.get("available_time_end")
    if isinstance(time_end, str) and time_end:
        try:
            h, m = map(int, time_end.split(":"))
            time_end = time(h, m)
        except ValueError:
            time_end = None

    db_doctor = Doctor(
        user_id=user_id,
        full_name=full_name,
        specialization=specialization,
        phone=kwargs.get("phone"),
        bio=kwargs.get("bio"),
        available_days=kwargs.get("available_days"),
        available_time_start=time_start,
        available_time_end=time_end
    )
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor

def update_doctor(db: Session, doctor_id: int, data: dict) -> Doctor | None:
    db_doctor = get_doctor(db, doctor_id)
    if not db_doctor:
        return None

    time_start = data.get("available_time_start")
    if time_start is not None:
        if isinstance(time_start, str):
            if time_start:
                try:
                    h, m = map(int, time_start.split(":"))
                    data["available_time_start"] = time(h, m)
                except ValueError:
                    data["available_time_start"] = None
            else:
                data["available_time_start"] = None

    time_end = data.get("available_time_end")
    if time_end is not None:
        if isinstance(time_end, str):
            if time_end:
                try:
                    h, m = map(int, time_end.split(":"))
                    data["available_time_end"] = time(h, m)
                except ValueError:
                    data["available_time_end"] = None
            else:
                data["available_time_end"] = None

    for key, value in data.items():
        if hasattr(db_doctor, key):
            setattr(db_doctor, key, value)

    db.commit()
    db.refresh(db_doctor)
    return db_doctor
