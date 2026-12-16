"""REST API routes for patient admission CRUD and discharge actions."""

from typing import Optional
from fastapi import APIRouter, Query, status

from app.schemas.patient import PatientCreate, PatientListResponse, PatientOut, PatientUpdate
from app.services import patient_service

router = APIRouter(prefix="/api/patients", tags=["Patients"])


@router.post(
    "",
    response_model=PatientOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new patient admission",
)
def create_patient_endpoint(payload: PatientCreate) -> PatientOut:
    """Validate and create a new patient admission record."""
    return patient_service.create_patient(payload)


@router.get(
    "",
    response_model=PatientListResponse,
    summary="List and filter patient admissions",
)
def list_patients_endpoint(
    name: Optional[str] = Query(default=None, description="Case-insensitive patient name search"),
    ward: Optional[str] = Query(default=None, description="Filter by ward"),
    department: Optional[str] = Query(default=None, description="Filter by department"),
    doctor: Optional[str] = Query(default=None, description="Filter by doctor"),
    status_param: Optional[str] = Query(
        default=None, alias="status", description="Filter by status (Admitted | Discharged)"
    ),
    page: int = Query(default=1, ge=1, description="Page number (1-indexed)"),
    limit: int = Query(default=10, ge=1, le=100, description="Items per page (1-100)"),
) -> PatientListResponse:
    """Retrieve paginated patients matching combined filter criteria."""
    return patient_service.list_patients(
        name=name,
        ward=ward,
        department=department,
        doctor=doctor,
        status_filter=status_param,
        page=page,
        limit=limit,
    )


@router.get(
    "/{patient_id}",
    response_model=PatientOut,
    summary="Get patient details by ID",
)
def get_patient_endpoint(patient_id: str) -> PatientOut:
    """Retrieve a single patient record by MongoDB ObjectId."""
    return patient_service.get_patient_by_id(patient_id)


@router.put(
    "/{patient_id}",
    response_model=PatientOut,
    summary="Update patient information",
)
def update_patient_endpoint(patient_id: str, payload: PatientUpdate) -> PatientOut:
    """Validate and update an existing patient record."""
    return patient_service.update_patient(patient_id, payload)


@router.patch(
    "/{patient_id}/discharge",
    response_model=PatientOut,
    summary="Discharge an admitted patient",
)
def discharge_patient_endpoint(patient_id: str) -> PatientOut:
    """Mark an admitted patient as Discharged without deleting their record."""
    return patient_service.discharge_patient(patient_id)


@router.delete(
    "/{patient_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a patient record",
)
def delete_patient_endpoint(patient_id: str) -> dict[str, object]:
    """Permanently remove a patient record from MongoDB."""
    result = patient_service.delete_patient(patient_id)
    return {
        "success": True,
        "message": "Patient record deleted successfully.",
        "data": result,
    }
