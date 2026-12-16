"""Application configuration and centralized hospital domain options."""

import os
from functools import lru_cache
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
if os.getenv("APP_ENV") != "test":
    load_dotenv(BASE_DIR / ".env", override=True)


ALLOWED_GENDERS: tuple[str, ...] = ("Male", "Female", "Other")

ALLOWED_WARDS: tuple[str, ...] = (
    "General Ward",
    "ICU",
    "Emergency",
    "Private Ward",
    "Pediatric Ward",
    "Maternity Ward",
)

ALLOWED_DEPARTMENTS: tuple[str, ...] = (
    "Cardiology",
    "Neurology",
    "Orthopedics",
    "General Medicine",
    "Pediatrics",
    "Surgery",
    "Emergency Medicine",
)

DOCTORS_BY_DEPARTMENT: dict[str, tuple[str, ...]] = {
    "Cardiology": ("Dr. Amit Sharma", "Dr. Kavita Rao", "Dr. Vikram Deshmukh"),
    "Neurology": ("Dr. Meera Iyer", "Dr. Siddharth Nair"),
    "Orthopedics": ("Dr. Rajesh Kulkarni", "Dr. Ananya Verma"),
    "General Medicine": ("Dr. Priya Menon", "Dr. Arjun Kapoor", "Dr. Sunita Joshi"),
    "Pediatrics": ("Dr. Neha Gupta", "Dr. Rohan Chatterjee"),
    "Surgery": ("Dr. Sanjay Malhotra", "Dr. Deepika Menon"),
    "Emergency Medicine": ("Dr. Vivek Sinha", "Dr. Pooja Hegde"),
}

ALL_DOCTORS: tuple[str, ...] = tuple(
    doc for docs in DOCTORS_BY_DEPARTMENT.values() for doc in docs
)

ALLOWED_STATUSES: tuple[str, ...] = ("Admitted", "Discharged")


class Settings:
    """Environment-backed runtime settings."""

    def __init__(self) -> None:
        self.app_name: str = "DScribe Patient Admission Management API"
        self.app_version: str = "1.0.0"
        self.app_env: str = os.getenv("APP_ENV", "development")
        self.mongodb_uri: str = os.getenv(
            "MONGODB_URI", "mongodb://localhost:27017")
        self.database_name: str = os.getenv(
            "DATABASE_NAME", "patient_admission_db")
        raw_origins = os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        )
        self.cors_origins: list[str] = [
            origin.strip().rstrip("/")
            for origin in raw_origins.split(",")
            if origin.strip()
        ]
        self.cors_origin_regex: str | None = (
            os.getenv("CORS_ORIGIN_REGEX", "").strip() or None
        )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
