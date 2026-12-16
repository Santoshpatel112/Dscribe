"""Service layer for persisting workspace settings in MongoDB."""

from typing import Any
from pymongo import ReturnDocument

from app.database.connection import get_settings_collection
from app.models.patient import utc_now_iso
from app.schemas.settings import WorkspaceSettingsOut, WorkspaceSettingsUpdate
from app.utils.realtime import broker

SETTINGS_DOC_ID = "workspace_preferences"


def _default_settings_doc() -> dict[str, Any]:
    now = utc_now_iso()
    return {
        "_id": SETTINGS_DOC_ID,
        "default_page_size": 10,
        "table_density": "comfortable",
        "sidebar_collapsed": False,
        "theme_preference": "system",
        "updated_at": now,
    }


def get_workspace_settings() -> WorkspaceSettingsOut:
    """Fetch workspace settings from MongoDB, initializing defaults if absent."""
    collection = get_settings_collection()
    doc = collection.find_one({"_id": SETTINGS_DOC_ID})
    if doc is None:
        doc = _default_settings_doc()
        collection.insert_one(doc)
    return WorkspaceSettingsOut(
        default_page_size=doc.get("default_page_size", 10),
        table_density=doc.get("table_density", "comfortable"),
        sidebar_collapsed=doc.get("sidebar_collapsed", False),
        theme_preference=doc.get("theme_preference", "system"),
        updated_at=doc.get("updated_at", utc_now_iso()),
    )


def update_workspace_settings(payload: WorkspaceSettingsUpdate) -> WorkspaceSettingsOut:
    """Persist workspace settings in MongoDB."""
    collection = get_settings_collection()
    now = utc_now_iso()
    updated = collection.find_one_and_update(
        {"_id": SETTINGS_DOC_ID},
        {
            "$set": {
                "default_page_size": payload.default_page_size,
                "table_density": payload.table_density,
                "sidebar_collapsed": payload.sidebar_collapsed,
                "theme_preference": payload.theme_preference,
                "updated_at": now,
            }
        },
        upsert=True,
        return_document=ReturnDocument.AFTER,
    )
    out = WorkspaceSettingsOut(
        default_page_size=updated["default_page_size"],
        table_density=updated["table_density"],
        sidebar_collapsed=updated["sidebar_collapsed"],
        theme_preference=updated["theme_preference"],
        updated_at=updated["updated_at"],
    )
    broker.publish("settings_changed", {"action": "update"})
    return out
