"""Comprehensive backend API tests for CRUD, validation, filtering, discharge, and stats."""

from datetime import date, timedelta
from bson import ObjectId


def valid_patient_payload(**overrides):
    """Build a valid patient payload with optional overrides."""
    base = {
        "name": "Rahul Sharma",
        "age": 35,
        "gender": "Male",
        "ward": "General Ward",
        "department": "Cardiology",
        "doctor": "Dr. Amit Sharma",
        "admission_date": date.today().isoformat(),
    }
    base.update(overrides)
    return base


def test_health_and_metadata_endpoints(client):
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"
    assert health.json()["database"] == "connected"

    meta = client.get("/api/metadata/options")
    assert meta.status_code == 200
    data = meta.json()
    assert "Male" in data["genders"]
    assert "ICU" in data["wards"]
    assert "Cardiology" in data["departments"]
    assert "Dr. Amit Sharma" in data["doctors_by_department"]["Cardiology"]


def test_create_patient_success_and_defaults(client):
    payload = valid_patient_payload(name="  Rahul   Sharma ")
    res = client.post("/api/patients", json=payload)
    assert res.status_code == 201
    body = res.json()
    assert body["name"] == "Rahul Sharma"
    assert body["age"] == 35
    assert body["status"] == "Admitted"
    assert ObjectId.is_valid(body["id"])
    assert body["created_at"]
    assert body["updated_at"]


def test_create_patient_rejects_invalid_names(client):
    bad_names = ["Rahul123", "Dr. Rahul", "Rahul@Sharma", "   ", "A", "12345"]
    for bad_name in bad_names:
        res = client.post("/api/patients", json=valid_patient_payload(name=bad_name))
        assert res.status_code == 422, f"Expected 422 for name={bad_name!r}, got {res.status_code}"
        assert res.json()["success"] is False
        assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_create_patient_rejects_invalid_ages(client):
    bad_ages = [-1, 121, 35.5, "abc", True, None]
    for bad_age in bad_ages:
        res = client.post("/api/patients", json=valid_patient_payload(age=bad_age))
        assert res.status_code == 422, f"Expected 422 for age={bad_age!r}"


def test_create_patient_accepts_boundary_ages(client):
    for boundary_age in (0, 120):
        res = client.post("/api/patients", json=valid_patient_payload(age=boundary_age))
        assert res.status_code == 201
        assert res.json()["age"] == boundary_age


def test_create_patient_rejects_invalid_dropdown_values_and_doctor_mismatch(client):
    cases = [
        {"gender": "Unknown"},
        {"ward": "VIP Suite"},
        {"department": "Dental"},
        {"doctor": "Dr. Strange"},
        {"department": "Cardiology", "doctor": "Dr. Meera Iyer"},  # Neurology doctor
        {"status": "Pending"},
    ]
    for override in cases:
        res = client.post("/api/patients", json=valid_patient_payload(**override))
        assert res.status_code == 422, f"Expected 422 for {override}"


def test_create_patient_rejects_future_and_invalid_admission_dates(client):
    tomorrow = (date.today() + timedelta(days=1)).isoformat()
    for bad_date in (tomorrow, "2026-02-30", "14-12-2026", "not-a-date"):
        res = client.post(
            "/api/patients", json=valid_patient_payload(admission_date=bad_date)
        )
        assert res.status_code == 422, f"Expected 422 for admission_date={bad_date!r}"


def test_create_patient_rejects_missing_required_fields(client):
    res = client.post("/api/patients", json={"name": "Rahul Sharma"})
    assert res.status_code == 422
    body = res.json()
    assert body["success"] is False
    assert len(body["error"]["details"]) >= 5


def test_get_update_delete_patient_and_error_cases(client):
    created = client.post("/api/patients", json=valid_patient_payload()).json()
    pid = created["id"]

    # Retrieve single
    fetched = client.get(f"/api/patients/{pid}")
    assert fetched.status_code == 200
    assert fetched.json()["id"] == pid

    # Update
    update_payload = valid_patient_payload(
        name="Rahul Kumar Sharma",
        age=36,
        ward="ICU",
        department="Neurology",
        doctor="Dr. Meera Iyer",
    )
    updated = client.put(f"/api/patients/{pid}", json=update_payload)
    assert updated.status_code == 200
    assert updated.json()["name"] == "Rahul Kumar Sharma"
    assert updated.json()["age"] == 36
    assert updated.json()["ward"] == "ICU"
    assert updated.json()["doctor"] == "Dr. Meera Iyer"

    # Delete
    deleted = client.delete(f"/api/patients/{pid}")
    assert deleted.status_code == 200
    assert deleted.json()["data"]["deleted_id"] == pid

    # Confirm 404 after delete
    missing = client.get(f"/api/patients/{pid}")
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "NOT_FOUND"

    # Nonexistent valid ObjectId
    random_oid = str(ObjectId())
    assert client.get(f"/api/patients/{random_oid}").status_code == 404
    assert client.put(f"/api/patients/{random_oid}", json=update_payload).status_code == 404
    assert client.delete(f"/api/patients/{random_oid}").status_code == 404
    assert client.patch(f"/api/patients/{random_oid}/discharge").status_code == 404

    # Invalid ObjectId format -> 400
    assert client.get("/api/patients/not-an-object-id").status_code == 400
    assert client.patch("/api/patients/12345/discharge").status_code == 400


def test_discharge_workflow_and_prevent_re_admit_via_discharge(client):
    created = client.post("/api/patients", json=valid_patient_payload()).json()
    pid = created["id"]
    assert created["status"] == "Admitted"

    # Discharge patient
    discharged = client.patch(f"/api/patients/{pid}/discharge")
    assert discharged.status_code == 200
    assert discharged.json()["status"] == "Discharged"

    # Calling discharge again must fail with 400 and never toggle back to Admitted
    second_call = client.patch(f"/api/patients/{pid}/discharge")
    assert second_call.status_code == 400
    assert second_call.json()["error"]["code"] == "BAD_REQUEST"

    # Record still exists in DB as Discharged (not deleted)
    after = client.get(f"/api/patients/{pid}").json()
    assert after["status"] == "Discharged"


def test_combined_filters_pagination_and_dashboard_stats(client):
    today = date.today().isoformat()
    yesterday = (date.today() - timedelta(days=1)).isoformat()

    records = [
        valid_patient_payload(
            name="Aarav Mehta",
            ward="ICU",
            department="Cardiology",
            doctor="Dr. Amit Sharma",
            admission_date=today,
            status="Admitted",
        ),
        valid_patient_payload(
            name="Aarav Verma",
            ward="General Ward",
            department="Cardiology",
            doctor="Dr. Kavita Rao",
            admission_date=yesterday,
            status="Discharged",
        ),
        valid_patient_payload(
            name="Priya Nair",
            ward="ICU",
            department="Neurology",
            doctor="Dr. Meera Iyer",
            admission_date=today,
            status="Admitted",
        ),
    ]
    for rec in records:
        res = client.post("/api/patients", json=rec)
        assert res.status_code == 201

    # Combined filters: name + ward + department + status
    filtered = client.get(
        "/api/patients",
        params={
            "name": "aarav",
            "ward": "ICU",
            "department": "Cardiology",
            "doctor": "Dr. Amit Sharma",
            "status": "Admitted",
        },
    )
    assert filtered.status_code == 200
    body = filtered.json()
    assert body["total"] == 1
    assert body["items"][0]["name"] == "Aarav Mehta"
    assert body["summary"]["total_patients"] == 3
    assert body["summary"]["admitted_count"] == 2
    assert body["summary"]["discharged_count"] == 1

    # Pagination
    page1 = client.get("/api/patients", params={"page": 1, "limit": 2})
    page2 = client.get("/api/patients", params={"page": 2, "limit": 2})
    assert page1.status_code == 200 and len(page1.json()["items"]) == 2
    assert page2.status_code == 200 and len(page2.json()["items"]) == 1
    assert page1.json()["total_pages"] == 2

    # Dashboard stats
    stats = client.get("/api/dashboard/stats")
    assert stats.status_code == 200
    s = stats.json()
    assert s["total_patients"] == 3
    assert s["currently_admitted"] == 2
    assert s["discharged_patients"] == 1
    assert s["todays_admissions"] == 2
    icu_entry = next(w for w in s["ward_distribution"] if w["label"] == "ICU")
    assert icu_entry["total"] == 2
    assert icu_entry["admitted"] == 2


def test_workspace_settings_mongodb_persistence(client):
    # Initial GET creates/returns defaults
    initial = client.get("/api/settings")
    assert initial.status_code == 200
    assert initial.json()["default_page_size"] == 10
    assert initial.json()["table_density"] == "comfortable"
    assert initial.json()["theme_preference"] == "system"

    # Update settings in MongoDB
    updated = client.put(
        "/api/settings",
        json={
            "default_page_size": 20,
            "table_density": "compact",
            "sidebar_collapsed": True,
            "theme_preference": "dark",
        },
    )
    assert updated.status_code == 200
    assert updated.json()["default_page_size"] == 20
    assert updated.json()["table_density"] == "compact"
    assert updated.json()["sidebar_collapsed"] is True
    assert updated.json()["theme_preference"] == "dark"

    # Subsequent GET reads persisted MongoDB values
    fetched = client.get("/api/settings")
    assert fetched.status_code == 200
    assert fetched.json()["default_page_size"] == 20
    assert fetched.json()["theme_preference"] == "dark"

    # Invalid settings rejected with 422
    bad = client.put(
        "/api/settings",
        json={
            "default_page_size": 99,
            "table_density": "ultra",
            "sidebar_collapsed": False,
            "theme_preference": "neon",
        },
    )
    assert bad.status_code == 422


def test_realtime_broker_publishes_mutation_events(client):
    import asyncio
    from app.utils.realtime import broker

    loop = asyncio.new_event_loop()
    try:
        broker.set_loop(loop)
        queue = broker.subscribe()
        created = client.post("/api/patients", json=valid_patient_payload())
        assert created.status_code == 201
        pid = created.json()["id"]

        loop.run_until_complete(asyncio.sleep(0))
        raw = queue.get_nowait()
        assert '"type": "patients_changed"' in raw
        assert pid in raw
        broker.unsubscribe(queue)
    finally:
        loop.close()
