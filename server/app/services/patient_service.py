"""Business logic and MongoDB operations for patient admission management."""

import math
import re
from datetime import date
from typing import Any, Optional
from pymongo import DESCENDING, ReturnDocument

from app.config import ALLOWED_DEPARTMENTS, ALLOWED_WARDS
from app.database.connection import get_patients_collection
from app.models.patient import patient_doc_to_dict, utc_now_iso
from app.schemas.patient import (
    DashboardStatsResponse,
    DistributionItem,
    PatientCreate,
    PatientListResponse,
    PatientOut,
    PatientSummaryCounts,
    PatientUpdate,
)
from app.utils.realtime import broker
from app.utils.responses import BadRequestError, NotFoundError
from app.validators.patient_validator import validate_object_id


def create_patient(payload: PatientCreate) -> PatientOut:
    """Persist a new patient record in MongoDB and return the created record."""
    collection = get_patients_collection()
    now = utc_now_iso()
    doc: dict[str, Any] = {
        "name": payload.name,
        "age": payload.age,
        "gender": payload.gender,
        "ward": payload.ward,
        "department": payload.department,
        "doctor": payload.doctor,
        "admission_date": payload.admission_date,
        "status": payload.status,
        "created_at": now,
        "updated_at": now,
    }
    result = collection.insert_one(doc)
    created = collection.find_one({"_id": result.inserted_id})
    if created is None:
        raise RuntimeError("Failed to retrieve newly created patient record.")
    out = PatientOut(**patient_doc_to_dict(created))
    broker.publish("patients_changed", {"action": "create", "patient_id": out.id})
    return out


def list_patients(
    name: Optional[str] = None,
    ward: Optional[str] = None,
    department: Optional[str] = None,
    doctor: Optional[str] = None,
    status_filter: Optional[str] = None,
    page: int = 1,
    limit: int = 10,
) -> PatientListResponse:
    """Query patients with combined filters, pagination, and global summary counts."""
    collection = get_patients_collection()
    query: dict[str, Any] = {}

    if name and name.strip():
        escaped = re.escape(name.strip())
        query["name"] = {"$regex": escaped, "$options": "i"}
    if ward and ward.strip():
        query["ward"] = ward.strip()
    if department and department.strip():
        query["department"] = department.strip()
    if doctor and doctor.strip():
        query["doctor"] = doctor.strip()
    if status_filter and status_filter.strip():
        query["status"] = status_filter.strip()

    total = collection.count_documents(query)
    total_pages = max(1, math.ceil(total / limit)) if total > 0 else 1
    skip = (page - 1) * limit

    cursor = (
        collection.find(query)
        .sort([("admission_date", DESCENDING), ("created_at", DESCENDING)])
        .skip(skip)
        .limit(limit)
    )
    items = [PatientOut(**patient_doc_to_dict(doc)) for doc in cursor]

    total_all = collection.count_documents({})
    admitted_count = collection.count_documents({"status": "Admitted"})
    discharged_count = collection.count_documents({"status": "Discharged"})

    return PatientListResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
        summary=PatientSummaryCounts(
            total_patients=total_all,
            admitted_count=admitted_count,
            discharged_count=discharged_count,
        ),
    )


def get_patient_by_id(patient_id: str) -> PatientOut:
    """Retrieve a single patient record by ObjectId string."""
    oid = validate_object_id(patient_id)
    doc = get_patients_collection().find_one({"_id": oid})
    if doc is None:
        raise NotFoundError(f"Patient with ID '{patient_id}' was not found.")
    return PatientOut(**patient_doc_to_dict(doc))


def update_patient(patient_id: str, payload: PatientUpdate) -> PatientOut:
    """Update an existing patient's fields in MongoDB."""
    oid = validate_object_id(patient_id)
    collection = get_patients_collection()
    existing = collection.find_one({"_id": oid})
    if existing is None:
        raise NotFoundError(f"Patient with ID '{patient_id}' was not found.")

    update_fields: dict[str, Any] = {
        "name": payload.name,
        "age": payload.age,
        "gender": payload.gender,
        "ward": payload.ward,
        "department": payload.department,
        "doctor": payload.doctor,
        "admission_date": payload.admission_date,
        "status": payload.status if payload.status is not None else existing["status"],
        "updated_at": utc_now_iso(),
    }

    updated = collection.find_one_and_update(
        {"_id": oid},
        {"$set": update_fields},
        return_document=ReturnDocument.AFTER,
    )
    if updated is None:
        raise NotFoundError(f"Patient with ID '{patient_id}' was not found.")
    out = PatientOut(**patient_doc_to_dict(updated))
    broker.publish("patients_changed", {"action": "update", "patient_id": out.id})
    return out


def delete_patient(patient_id: str) -> dict[str, str]:
    """Permanently delete a patient record by ObjectId string."""
    oid = validate_object_id(patient_id)
    result = get_patients_collection().delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise NotFoundError(f"Patient with ID '{patient_id}' was not found.")
    broker.publish("patients_changed", {"action": "delete", "patient_id": patient_id})
    return {"deleted_id": patient_id}


def discharge_patient(patient_id: str) -> PatientOut:
    """Mark an admitted patient as Discharged. Never reverts a discharged patient."""
    oid = validate_object_id(patient_id)
    collection = get_patients_collection()
    existing = collection.find_one({"_id": oid})
    if existing is None:
        raise NotFoundError(f"Patient with ID '{patient_id}' was not found.")

    if existing.get("status") == "Discharged":
        raise BadRequestError(
            message="Patient is already discharged and cannot be marked as Admitted through this endpoint.",
            details={"patient_id": patient_id, "current_status": "Discharged"},
        )

    updated = collection.find_one_and_update(
        {"_id": oid, "status": "Admitted"},
        {"$set": {"status": "Discharged", "updated_at": utc_now_iso()}},
        return_document=ReturnDocument.AFTER,
    )
    if updated is None:
        raise BadRequestError(
            message="Unable to discharge patient because their status has changed."
        )
    out = PatientOut(**patient_doc_to_dict(updated))
    broker.publish("patients_changed", {"action": "discharge", "patient_id": out.id})
    return out


def _build_distribution(
    collection_field: str, allowed_labels: tuple[str, ...]
) -> list[DistributionItem]:
    """Aggregate patient counts grouped by ward or department."""
    collection = get_patients_collection()
    pipeline = [
        {
            "$group": {
                "_id": f"${collection_field}",
                "total": {"$sum": 1},
                "admitted": {
                    "$sum": {"$cond": [{"$eq": ["$status", "Admitted"]}, 1, 0]}
                },
                "discharged": {
                    "$sum": {"$cond": [{"$eq": ["$status", "Discharged"]}, 1, 0]}
                },
            }
        }
    ]
    aggregated = {row["_id"]: row for row in collection.aggregate(pipeline)}
    items = [
        DistributionItem(
            label=label,
            total=aggregated.get(label, {}).get("total", 0),
            admitted=aggregated.get(label, {}).get("admitted", 0),
            discharged=aggregated.get(label, {}).get("discharged", 0),
        )
        for label in allowed_labels
    ]
    items.sort(key=lambda item: (-item.total, item.label))
    return items


def get_dashboard_stats() -> DashboardStatsResponse:
    """Compute real-time hospital KPIs, distributions, and recent patient lists."""
    collection = get_patients_collection()
    today_iso = date.today().isoformat()

    total_patients = collection.count_documents({})
    currently_admitted = collection.count_documents({"status": "Admitted"})
    discharged_patients = collection.count_documents({"status": "Discharged"})
    todays_admissions = collection.count_documents({"admission_date": today_iso})

    ward_distribution = _build_distribution("ward", ALLOWED_WARDS)
    department_distribution = _build_distribution("department", ALLOWED_DEPARTMENTS)

    recent_cursor = (
        collection.find({})
        .sort([("admission_date", DESCENDING), ("created_at", DESCENDING)])
        .limit(6)
    )
    recent_patients = [PatientOut(**patient_doc_to_dict(doc)) for doc in recent_cursor]

    recent_admitted_cursor = (
        collection.find({"status": "Admitted"})
        .sort([("admission_date", DESCENDING), ("created_at", DESCENDING)])
        .limit(5)
    )
    recent_admissions = [
        PatientOut(**patient_doc_to_dict(doc)) for doc in recent_admitted_cursor
    ]

    return DashboardStatsResponse(
        total_patients=total_patients,
        currently_admitted=currently_admitted,
        discharged_patients=discharged_patients,
        todays_admissions=todays_admissions,
        ward_distribution=ward_distribution,
        department_distribution=department_distribution,
        recent_patients=recent_patients,
        recent_admissions=recent_admissions,
    )
