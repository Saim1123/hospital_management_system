from datetime import datetime

from sqlalchemy.orm import Session

from app.models.patient import Patient


def get_patient(db: Session, patient_id: int) -> Patient | None:
    return db.query(Patient).filter(Patient.id == patient_id).first()


def get_patient_by_user_id(db: Session, user_id: int) -> Patient | None:
    return db.query(Patient).filter(Patient.user_id == user_id).first()


def create_patient(db: Session, user_id: int, full_name: str, **kwargs) -> Patient:
    dob = kwargs.get("dob")
    if isinstance(dob, str) and dob:
        try:
            dob = datetime.strptime(dob, "%Y-%m-%d").date()
        except ValueError:
            dob = None

    db_patient = Patient(
        user_id=user_id,
        full_name=full_name,
        dob=dob,
        gender=kwargs.get("gender"),
        phone=kwargs.get("phone"),
        address=kwargs.get("address"),
        blood_group=kwargs.get("blood_group"),
    )
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


def update_patient(db: Session, patient_id: int, data: dict) -> Patient | None:
    db_patient = get_patient(db, patient_id)
    if not db_patient:
        return None

    dob = data.get("dob")
    if dob is not None:
        if isinstance(dob, str):
            if dob:
                try:
                    data["dob"] = datetime.strptime(dob, "%Y-%m-%d").date()
                except ValueError:
                    data["dob"] = None
            else:
                data["dob"] = None

    for key, value in data.items():
        if hasattr(db_patient, key):
            setattr(db_patient, key, value)

    db.commit()
    db.refresh(db_patient)
    return db_patient
