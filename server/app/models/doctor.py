from datetime import time
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Integer, String, Time
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.appointment import Appointment



class Doctor(Base):
    __tablename__ = "doctors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    full_name: Mapped[str] = mapped_column(String, nullable=False)
    specialization: Mapped[str] = mapped_column(String, nullable=False)
    phone: Mapped[str] = mapped_column(String, nullable=True)
    bio: Mapped[str] = mapped_column(String, nullable=True)
    available_days: Mapped[str] = mapped_column(String, nullable=True)
    available_time_start: Mapped[time] = mapped_column(Time, nullable=True)
    available_time_end: Mapped[time] = mapped_column(Time, nullable=True)


    user: Mapped["User"] = relationship("User", back_populates="doctor")
    appointments: Mapped[list["Appointment"]] = relationship("Appointment", back_populates="doctor")

    def __repr__(self) -> str:
        return (
            f"<Doctor id={self.id} name={self.full_name!r} "
            f"spec={self.specialization!r}>"
        )

