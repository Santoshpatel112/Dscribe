"""MongoDB patient document helpers."""

from datetime import datetime, timezone
from typing import Any


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).isoformat()


def patient_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a raw MongoDB patient document into an API-ready dictionary."""
    return {
        "id": str(doc["_id"]),
        "name": doc["name"],
        "age": doc["age"],
        "gender": doc["gender"],
        "ward": doc["ward"],
        "department": doc["department"],
        "doctor": doc["doctor"],
        "admission_date": doc["admission_date"],
        "status": doc["status"],
        "created_at": doc["created_at"],
        "updated_at": doc["updated_at"],
    }
