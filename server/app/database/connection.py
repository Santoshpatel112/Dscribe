"""MongoDB connection management and index initialization."""

from typing import Optional
from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.collection import Collection
from pymongo.database import Database

from app.config import get_settings

_client: Optional[MongoClient] = None
_indexes_ensured: bool = False


def get_mongo_client() -> MongoClient:
    """Return a singleton PyMongo client instance."""
    global _client
    if _client is None:
        settings = get_settings()
        _client = MongoClient(
            settings.mongodb_uri,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=5000,
        )
    return _client


def get_database() -> Database:
    """Return the configured MongoDB database."""
    settings = get_settings()
    return get_mongo_client()[settings.database_name]


def get_patients_collection() -> Collection:
    """Return the patients collection."""
    return get_database()["patients"]


def get_settings_collection() -> Collection:
    """Return the workspace settings collection."""
    return get_database()["settings"]


def ensure_indexes() -> None:
    """Create MongoDB indexes for frequently queried patient fields."""
    global _indexes_ensured
    collection = get_patients_collection()
    collection.create_index([("name", ASCENDING)], name="idx_patient_name")
    collection.create_index([("ward", ASCENDING)], name="idx_patient_ward")
    collection.create_index([("department", ASCENDING)], name="idx_patient_department")
    collection.create_index([("doctor", ASCENDING)], name="idx_patient_doctor")
    collection.create_index([("status", ASCENDING)], name="idx_patient_status")
    collection.create_index(
        [("admission_date", DESCENDING), ("created_at", DESCENDING)],
        name="idx_patient_dates",
    )
    _indexes_ensured = True


def ping_database() -> bool:
    """Check whether MongoDB responds to ping and ensure indexes once connected."""
    try:
        get_mongo_client().admin.command("ping")
        if not _indexes_ensured:
            ensure_indexes()
        return True
    except Exception:
        return False


def close_mongo_client() -> None:
    """Close the MongoDB client connection cleanly."""
    global _client, _indexes_ensured
    if _client is not None:
        _client.close()
        _client = None
    _indexes_ensured = False
