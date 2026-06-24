from typing import Optional

from pydantic import BaseModel


class DoctorOut(BaseModel):
    id: int
    user_id: int
    full_name: str
    specialization: str
    phone: Optional[str] = None
    bio: Optional[str] = None
    available_days: Optional[str] = None
    available_time_start: Optional[str] = None
    available_time_end: Optional[str] = None

    class Config:
        from_attributes = True


class DoctorUpdate(BaseModel):
    full_name: Optional[str] = None
    specialization: Optional[str] = None
    phone: Optional[str] = None
    bio: Optional[str] = None
    available_days: Optional[str] = None
    available_time_start: Optional[str] = None
    available_time_end: Optional[str] = None
