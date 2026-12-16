"""Independent server-side validators for patient records and identifiers."""

import re
from datetime import date
from typing import Any
from bson import ObjectId

from app.config import (
    ALL_DOCTORS,
    ALLOWED_DEPARTMENTS,
    ALLOWED_GENDERS,
    ALLOWED_STATUSES,
    ALLOWED_WARDS,
    DOCTORS_BY_DEPARTMENT,
)
from app.utils.responses import BadRequestError

NAME_PATTERN = re.compile(r"^[A-Za-z]+(?: [A-Za-z]+)*$")


def validate_patient_name(value: Any) -> str:
    """Validate that patient name is non-empty and contains only letters and spaces."""
    if not isinstance(value, str):
        raise ValueError("Full name must be a text string.")
    normalized = " ".join(value.strip().split())
    if not normalized:
        raise ValueError("Full name is required.")
    if len(normalized) < 2:
        raise ValueError("Full name must be at least 2 characters long.")
    if len(normalized) > 100:
        raise ValueError("Full name must not exceed 100 characters.")
    if not NAME_PATTERN.match(normalized):
        raise ValueError(
            "Full name must contain only alphabetic characters and spaces."
        )
    return normalized


def validate_patient_age(value: Any) -> int:
    """Validate that age is strictly an integer between 0 and 120 inclusive."""
    if isinstance(value, bool):
        raise ValueError("Age must be a valid integer between 0 and 120.")
    if isinstance(value, float):
        raise ValueError("Age must be a whole integer without decimals.")
    if isinstance(value, str):
        stripped = value.strip()
        if not stripped.isdigit():
            raise ValueError("Age must be a valid integer between 0 and 120.")
        value = int(stripped)
    if not isinstance(value, int):
        raise ValueError("Age must be a valid integer between 0 and 120.")
    if value < 0 or value > 120:
        raise ValueError("Age must be between 0 and 120.")
    return value


def validate_allowed_option(value: Any, allowed: tuple[str, ...], field_name: str) -> str:
    """Validate that a value matches one of the configured allowed options."""
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field_name} is required.")
    cleaned = value.strip()
    if cleaned not in allowed:
        raise ValueError(
            f"Invalid {field_name.lower()}. Allowed values: {', '.join(allowed)}."
        )
    return cleaned


def validate_gender(value: Any) -> str:
    """Validate patient gender."""
    return validate_allowed_option(value, ALLOWED_GENDERS, "Gender")


def validate_ward(value: Any) -> str:
    """Validate hospital ward."""
    return validate_allowed_option(value, ALLOWED_WARDS, "Ward")


def validate_department(value: Any) -> str:
    """Validate hospital department."""
    return validate_allowed_option(value, ALLOWED_DEPARTMENTS, "Department")


def validate_status(value: Any) -> str:
    """Validate admission status."""
    return validate_allowed_option(value, ALLOWED_STATUSES, "Status")


def validate_doctor(doctor: Any, department: str | None = None) -> str:
    """Validate configured doctor and ensure department compatibility when known."""
    cleaned = validate_allowed_option(doctor, ALL_DOCTORS, "Doctor")
    if department and department in DOCTORS_BY_DEPARTMENT:
        dept_doctors = DOCTORS_BY_DEPARTMENT[department]
        if cleaned not in dept_doctors:
            raise ValueError(
                f"{cleaned} is not assigned to the {department} department."
            )
    return cleaned


def validate_admission_date(value: Any) -> str:
    """Validate ISO YYYY-MM-DD admission date and forbid future dates."""
    if isinstance(value, date):
        parsed = value
    elif isinstance(value, str):
        cleaned = value.strip()
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", cleaned):
            raise ValueError("Admission date must be in YYYY-MM-DD format.")
        try:
            parsed = date.fromisoformat(cleaned)
        except ValueError as exc:
            raise ValueError("Admission date is not a valid calendar date.") from exc
    else:
        raise ValueError("Admission date must be a valid YYYY-MM-DD date.")

    if parsed > date.today():
        raise ValueError("Admission date cannot be in the future.")
    return parsed.isoformat()


def validate_object_id(patient_id: str) -> ObjectId:
    """Validate a MongoDB ObjectId path parameter and raise 400 if malformed."""
    if not ObjectId.is_valid(patient_id):
        raise BadRequestError(
            message=f"Invalid patient ID format: '{patient_id}'.",
            details={"patient_id": patient_id},
        )
    return ObjectId(patient_id)
