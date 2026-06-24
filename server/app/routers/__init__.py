from .appointments import router as appointments_router
from .auth import router as auth_router
from .doctors import router as doctors_router
from .patients import router as patients_router

__all__ = [
    "appointments_router",
    "auth_router",
    "doctors_router",
    "patients_router",
]

