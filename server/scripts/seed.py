"""Seed script to populate MongoDB with realistic fictional patient admission records.

Usage:
    python -m scripts.seed           # Safely inserts demo records if not already present
    python -m scripts.seed --reset   # Clears existing records and re-seeds demo data
"""

import argparse
import sys
from datetime import date, timedelta
from pathlib import Path

# Allow running directly as `python scripts/seed.py` or `python -m scripts.seed`
SERVER_DIR = Path(__file__).resolve().parent.parent
if str(SERVER_DIR) not in sys.path:
    sys.path.insert(0, str(SERVER_DIR))

from app.database.connection import ensure_indexes, get_patients_collection, close_mongo_client
from app.models.patient import utc_now_iso
from app.schemas.patient import PatientCreate


def build_demo_patients() -> list[dict]:
    """Generate 18 fictional patient admission records with valid non-future dates."""
    today = date.today()

    def days_ago(n: int) -> str:
        return (today - timedelta(days=n)).isoformat()

    raw_records = [
        {
            "name": "Rahul Sharma",
            "age": 48,
            "gender": "Male",
            "ward": "ICU",
            "department": "Cardiology",
            "doctor": "Dr. Amit Sharma",
            "admission_date": days_ago(0),
            "status": "Admitted",
        },
        {
            "name": "Anjali Deshmukh",
            "age": 34,
            "gender": "Female",
            "ward": "Maternity Ward",
            "department": "General Medicine",
            "doctor": "Dr. Priya Menon",
            "admission_date": days_ago(0),
            "status": "Admitted",
        },
        {
            "name": "Aarav Patel",
            "age": 7,
            "gender": "Male",
            "ward": "Pediatric Ward",
            "department": "Pediatrics",
            "doctor": "Dr. Neha Gupta",
            "admission_date": days_ago(0),
            "status": "Admitted",
        },
        {
            "name": "Meenakshi Nair",
            "age": 62,
            "gender": "Female",
            "ward": "Private Ward",
            "department": "Neurology",
            "doctor": "Dr. Meera Iyer",
            "admission_date": days_ago(1),
            "status": "Admitted",
        },
        {
            "name": "Vikram Singhania",
            "age": 55,
            "gender": "Male",
            "ward": "General Ward",
            "department": "Orthopedics",
            "doctor": "Dr. Rajesh Kulkarni",
            "admission_date": days_ago(2),
            "status": "Admitted",
        },
        {
            "name": "Sana Khan",
            "age": 29,
            "gender": "Female",
            "ward": "Emergency",
            "department": "Emergency Medicine",
            "doctor": "Dr. Vivek Sinha",
            "admission_date": days_ago(1),
            "status": "Admitted",
        },
        {
            "name": "Karthik Subramanian",
            "age": 41,
            "gender": "Male",
            "ward": "General Ward",
            "department": "Surgery",
            "doctor": "Dr. Sanjay Malhotra",
            "admission_date": days_ago(3),
            "status": "Admitted",
        },
        {
            "name": "Priyanka Verma",
            "age": 38,
            "gender": "Female",
            "ward": "Private Ward",
            "department": "Cardiology",
            "doctor": "Dr. Kavita Rao",
            "admission_date": days_ago(4),
            "status": "Discharged",
        },
        {
            "name": "Rohan Malhotra",
            "age": 24,
            "gender": "Male",
            "ward": "Emergency",
            "department": "Emergency Medicine",
            "doctor": "Dr. Pooja Hegde",
            "admission_date": days_ago(5),
            "status": "Discharged",
        },
        {
            "name": "Lakshmi Narayanan",
            "age": 69,
            "gender": "Female",
            "ward": "ICU",
            "department": "Neurology",
            "doctor": "Dr. Siddharth Nair",
            "admission_date": days_ago(2),
            "status": "Admitted",
        },
        {
            "name": "Devansh Joshi",
            "age": 11,
            "gender": "Male",
            "ward": "Pediatric Ward",
            "department": "Pediatrics",
            "doctor": "Dr. Rohan Chatterjee",
            "admission_date": days_ago(6),
            "status": "Discharged",
        },
        {
            "name": "Nandini Kulkarni",
            "age": 46,
            "gender": "Female",
            "ward": "General Ward",
            "department": "General Medicine",
            "doctor": "Dr. Arjun Kapoor",
            "admission_date": days_ago(3),
            "status": "Admitted",
        },
        {
            "name": "Harshvardhan Rao",
            "age": 52,
            "gender": "Male",
            "ward": "Private Ward",
            "department": "Cardiology",
            "doctor": "Dr. Vikram Deshmukh",
            "admission_date": days_ago(7),
            "status": "Discharged",
        },
        {
            "name": "Sneha Bansal",
            "age": 31,
            "gender": "Female",
            "ward": "Maternity Ward",
            "department": "General Medicine",
            "doctor": "Dr. Sunita Joshi",
            "admission_date": days_ago(4),
            "status": "Admitted",
        },
        {
            "name": "Mohammed Iqbal",
            "age": 59,
            "gender": "Male",
            "ward": "General Ward",
            "department": "Orthopedics",
            "doctor": "Dr. Ananya Verma",
            "admission_date": days_ago(9),
            "status": "Discharged",
        },
        {
            "name": "Kavya Krishnan",
            "age": 27,
            "gender": "Female",
            "ward": "General Ward",
            "department": "Surgery",
            "doctor": "Dr. Deepika Menon",
            "admission_date": days_ago(5),
            "status": "Admitted",
        },
        {
            "name": "Suresh Babu",
            "age": 74,
            "gender": "Male",
            "ward": "ICU",
            "department": "Cardiology",
            "doctor": "Dr. Amit Sharma",
            "admission_date": days_ago(11),
            "status": "Discharged",
        },
        {
            "name": "Rituja Gokhale",
            "age": 19,
            "gender": "Other",
            "ward": "Emergency",
            "department": "Emergency Medicine",
            "doctor": "Dr. Vivek Sinha",
            "admission_date": days_ago(1),
            "status": "Admitted",
        },
    ]

    validated_docs = []
    for item in raw_records:
        validated = PatientCreate(**item)
        now = utc_now_iso()
        validated_docs.append(
            {
                "name": validated.name,
                "age": validated.age,
                "gender": validated.gender,
                "ward": validated.ward,
                "department": validated.department,
                "doctor": validated.doctor,
                "admission_date": validated.admission_date,
                "status": validated.status,
                "created_at": now,
                "updated_at": now,
            }
        )
    return validated_docs


def seed_database(reset: bool = False) -> None:
    """Insert demo patient records without duplicating existing entries."""
    ensure_indexes()
    collection = get_patients_collection()

    if reset:
        deleted = collection.delete_many({})
        print(f"Reset requested: removed {deleted.deleted_count} existing record(s).")

    demo_docs = build_demo_patients()
    inserted_count = 0
    skipped_count = 0

    for doc in demo_docs:
        exists = collection.find_one(
            {
                "name": doc["name"],
                "doctor": doc["doctor"],
                "admission_date": doc["admission_date"],
            }
        )
        if exists:
            skipped_count += 1
            continue
        collection.insert_one(doc)
        inserted_count += 1

    print(
        f"Seed complete: {inserted_count} inserted, {skipped_count} already existed "
        f"(total records in DB: {collection.count_documents({})})."
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Seed DScribe Patient Admission database with fictional demo records."
    )
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Delete all existing patient records before inserting demo data.",
    )
    args = parser.parse_args()
    try:
        seed_database(reset=args.reset)
    finally:
        close_mongo_client()


if __name__ == "__main__":
    main()
