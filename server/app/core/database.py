from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import settings


def _build_engine():
    if settings.DATABASE_URL.startswith("sqlite"):
        return create_engine(
            settings.DATABASE_URL, connect_args={"check_same_thread": False}
        )

    try:
        return create_engine(settings.DATABASE_URL)
    except ModuleNotFoundError as exc:
        if exc.name != "psycopg2":
            raise

        fallback_url = "sqlite:///./hospital.db"
        return create_engine(fallback_url, connect_args={"check_same_thread": False})


engine = _build_engine()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
