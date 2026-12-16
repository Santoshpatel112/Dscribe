"""Pydantic schemas for patient CRUD, filtering, and dashboard statistics."""

from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.validators.patient_validator import (
    validate_admission_date,
    validate_department,
    validate_doctor,
    validate_gender,
    validate_patient_age,
    validate_patient_name,
    validate_status,
    validate_ward,
)


class PatientCreate(BaseModel):
    """Schema for creating a new patient admission."""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(..., description="Patient full name (alphabetic characters and spaces only)")
    age: int = Field(..., description="Patient age in years (0-120)")
    gender: str = Field(..., description="Patient gender")
    ward: str = Field(..., description="Assigned hospital ward")
    department: str = Field(..., description="Assigned medical department")
    doctor: str = Field(..., description="Attending physician")
    admission_date: str = Field(..., description="Admission date in YYYY-MM-DD format")
    status: Literal["Admitted", "Discharged"] = Field(
        default="Admitted", description="Admission status"
    )

    @field_validator("name", mode="before")
    @classmethod
    def check_name(cls, v: object) -> str:
        return validate_patient_name(v)

    @field_validator("age", mode="before")
    @classmethod
    def check_age(cls, v: object) -> int:
        return validate_patient_age(v)

    @field_validator("gender", mode="before")
    @classmethod
    def check_gender(cls, v: object) -> str:
        return validate_gender(v)

    @field_validator("ward", mode="before")
    @classmethod
    def check_ward(cls, v: object) -> str:
        return validate_ward(v)

    @field_validator("department", mode="before")
    @classmethod
    def check_department(cls, v: object) -> str:
        return validate_department(v)

    @field_validator("admission_date", mode="before")
    @classmethod
    def check_admission_date(cls, v: object) -> str:
        return validate_admission_date(v)

    @field_validator("status", mode="before")
    @classmethod
    def check_status(cls, v: object) -> str:
        if v is None:
            return "Admitted"
        return validate_status(v)

    @model_validator(mode="after")
    def check_doctor_department(self) -> "PatientCreate":
        self.doctor = validate_doctor(self.doctor, self.department)
        return self


class PatientUpdate(BaseModel):
    """Schema for updating an existing patient record."""

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(..., description="Patient full name")
    age: int = Field(..., description="Patient age in years (0-120)")
    gender: str = Field(..., description="Patient gender")
    ward: str = Field(..., description="Assigned hospital ward")
    department: str = Field(..., description="Assigned medical department")
    doctor: str = Field(..., description="Attending physician")
    admission_date: str = Field(..., description="Admission date in YYYY-MM-DD format")
    status: Optional[Literal["Admitted", "Discharged"]] = Field(
        default=None, description="Admission status"
    )

    @field_validator("name", mode="before")
    @classmethod
    def check_name(cls, v: object) -> str:
        return validate_patient_name(v)

    @field_validator("age", mode="before")
    @classmethod
    def check_age(cls, v: object) -> int:
        return validate_patient_age(v)

    @field_validator("gender", mode="before")
    @classmethod
    def check_gender(cls, v: object) -> str:
        return validate_gender(v)

    @field_validator("ward", mode="before")
    @classmethod
    def check_ward(cls, v: object) -> str:
        return validate_ward(v)

    @field_validator("department", mode="before")
    @classmethod
    def check_department(cls, v: object) -> str:
        return validate_department(v)

    @field_validator("admission_date", mode="before")
    @classmethod
    def check_admission_date(cls, v: object) -> str:
        return validate_admission_date(v)

    @field_validator("status", mode="before")
    @classmethod
    def check_status(cls, v: object) -> Optional[str]:
        if v is None:
            return None
        return validate_status(v)

    @model_validator(mode="after")
    def check_doctor_department(self) -> "PatientUpdate":
        self.doctor = validate_doctor(self.doctor, self.department)
        return self


class PatientOut(BaseModel):
    """Serialized patient record returned by API endpoints."""

    id: str
    name: str
    age: int
    gender: str
    ward: str
    department: str
    doctor: str
    admission_date: str
    status: str
    created_at: str
    updated_at: str


class PatientSummaryCounts(BaseModel):
    """Aggregate patient status counts across the database."""

    total_patients: int
    admitted_count: int
    discharged_count: int


class PatientListResponse(BaseModel):
    """Paginated list of patients with metadata and summary counts."""

    items: list[PatientOut]
    total: int
    page: int
    limit: int
    total_pages: int
    summary: PatientSummaryCounts


class DistributionItem(BaseModel):
    """Patient breakdown for a ward or department."""

    label: str
    total: int
    admitted: int
    discharged: int


class DashboardStatsResponse(BaseModel):
    """Real-time dashboard KPI and distribution statistics."""

    total_patients: int
    currently_admitted: int
    discharged_patients: int
    todays_admissions: int
    ward_distribution: list[DistributionItem]
    department_distribution: list[DistributionItem]
    recent_patients: list[PatientOut]
    recent_admissions: list[PatientOut]


class MetadataOptionsResponse(BaseModel):
    """Hospital configuration options exposed for clients."""

    genders: list[str]
    wards: list[str]
    departments: list[str]
    doctors_by_department: dict[str, list[str]]
    statuses: list[str]
