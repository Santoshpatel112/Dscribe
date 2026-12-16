"""REST API routes for real-time hospital dashboard statistics and configuration."""

from fastapi import APIRouter

from app.config import (
    ALLOWED_DEPARTMENTS,
    ALLOWED_GENDERS,
    ALLOWED_STATUSES,
    ALLOWED_WARDS,
    DOCTORS_BY_DEPARTMENT,
)
from app.schemas.patient import DashboardStatsResponse, MetadataOptionsResponse
from app.services import patient_service

router = APIRouter(prefix="/api", tags=["Dashboard & Configuration"])


@router.get(
    "/dashboard/stats",
    response_model=DashboardStatsResponse,
    summary="Get live hospital admission statistics",
)
def get_dashboard_stats_endpoint() -> DashboardStatsResponse:
    """Return real MongoDB-derived KPIs, ward/department distributions, and recent admissions."""
    return patient_service.get_dashboard_stats()


@router.get(
    "/metadata/options",
    response_model=MetadataOptionsResponse,
    summary="Get hospital dropdown configuration options",
)
def get_metadata_options_endpoint() -> MetadataOptionsResponse:
    """Return configured genders, wards, departments, doctors by department, and statuses."""
    return MetadataOptionsResponse(
        genders=list(ALLOWED_GENDERS),
        wards=list(ALLOWED_WARDS),
        departments=list(ALLOWED_DEPARTMENTS),
        doctors_by_department={k: list(v) for k, v in DOCTORS_BY_DEPARTMENT.items()},
        statuses=list(ALLOWED_STATUSES),
    )
