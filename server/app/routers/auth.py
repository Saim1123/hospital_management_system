from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import create_access_token, hash_password, verify_password
from app.crud.doctor import create_doctor
from app.crud.patient import create_patient
from app.dependencies import get_current_user
from app.models.user import User, UserRole
from app.schemas.user import Token, UserCreate, UserLogin, UserOut

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered."
        )

    role_str = user_in.role.lower()
    if role_str not in [UserRole.DOCTOR, UserRole.PATIENT]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role. Must be 'doctor' or 'patient'.",
        )

    hashed_pwd = hash_password(user_in.password)
    db_user = User(
        email=user_in.email, password_hash=hashed_pwd, role=UserRole(role_str)
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    try:
        if db_user.role == UserRole.DOCTOR:
            if not user_in.full_name or not user_in.specialization:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="full_name and specialization are required for doctor registration.",
                )
            create_doctor(
                db=db,
                user_id=db_user.id,
                full_name=user_in.full_name,
                specialization=user_in.specialization,
                phone=user_in.phone,
                bio=user_in.bio,
                available_days=user_in.available_days,
                available_time_start=user_in.available_time_start,
                available_time_end=user_in.available_time_end,
            )
        elif db_user.role == UserRole.PATIENT:
            if not user_in.full_name:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="full_name is required for patient registration.",
                )
            create_patient(
                db=db,
                user_id=db_user.id,
                full_name=user_in.full_name,
                dob=user_in.dob,
                gender=user_in.gender,
                phone=user_in.phone,
                address=user_in.address,
                blood_group=user_in.blood_group,
            )
    except Exception as e:
        db.delete(db_user)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to create profile: {str(e)}",
        )

    return db_user


@router.post("/login", response_model=Token)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect email or password.",
        )

    access_token = create_access_token(
        data={"sub": user.email, "role": user.role.value}
    )
    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    user_data = {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role.value,
        "created_at": current_user.created_at,
    }

    if current_user.role == UserRole.DOCTOR and current_user.doctor:
        doc = current_user.doctor
        user_data["doctor"] = {
            "id": doc.id,
            "user_id": doc.user_id,
            "full_name": doc.full_name,
            "specialization": doc.specialization,
            "phone": doc.phone,
            "bio": doc.bio,
            "available_days": doc.available_days,
            "available_time_start": str(doc.available_time_start)
            if doc.available_time_start
            else None,
            "available_time_end": str(doc.available_time_end)
            if doc.available_time_end
            else None,
        }
    elif current_user.role == UserRole.PATIENT and current_user.patient:
        pat = current_user.patient
        user_data["patient"] = {
            "id": pat.id,
            "user_id": pat.user_id,
            "full_name": pat.full_name,
            "dob": str(pat.dob) if pat.dob else None,
            "gender": pat.gender,
            "phone": pat.phone,
            "address": pat.address,
            "blood_group": pat.blood_group,
        }

    return user_data
