"""Pytest fixtures configuring an isolated MongoDB test database."""

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

SERVER_DIR = Path(__file__).resolve().parent.parent
if str(SERVER_DIR) not in sys.path:
    sys.path.insert(0, str(SERVER_DIR))

# Isolate tests from the development/Atlas database before importing app modules.
os.environ["APP_ENV"] = "test"
os.environ["DATABASE_NAME"] = "patient_admission_test_db"
os.environ["MONGODB_URI"] = os.environ.get("TEST_MONGODB_URI", "mongodb://localhost:27017")

from app.config import get_settings
from app.database.connection import (
    close_mongo_client,
    ensure_indexes,
    get_patients_collection,
    get_settings_collection,
)
from app.main import app


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    """Ensure indexes exist in the test DB and clean up after the suite."""
    get_settings.cache_clear()
    ensure_indexes()
    yield
    get_patients_collection().delete_many({})
    get_settings_collection().delete_many({})
    close_mongo_client()


@pytest.fixture(autouse=True)
def clean_patients_collection():
    """Reset the patients and settings collections before each test for deterministic results."""
    get_patients_collection().delete_many({})
    get_settings_collection().delete_many({})
    yield


@pytest.fixture()
def client() -> TestClient:
    """FastAPI TestClient instance."""
    with TestClient(app) as test_client:
        yield test_client
