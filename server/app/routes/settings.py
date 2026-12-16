"""REST API routes for MongoDB-persisted workspace settings."""

from fastapi import APIRouter

from app.schemas.settings import WorkspaceSettingsOut, WorkspaceSettingsUpdate
from app.services import settings_service

router = APIRouter(prefix="/api/settings", tags=["Settings"])


@router.get(
    "",
    response_model=WorkspaceSettingsOut,
    summary="Get workspace settings from MongoDB",
)
def get_settings_endpoint() -> WorkspaceSettingsOut:
    """Return workspace UI settings stored in MongoDB."""
    return settings_service.get_workspace_settings()


@router.put(
    "",
    response_model=WorkspaceSettingsOut,
    summary="Update workspace settings in MongoDB",
)
def update_settings_endpoint(payload: WorkspaceSettingsUpdate) -> WorkspaceSettingsOut:
    """Persist workspace UI settings in MongoDB."""
    return settings_service.update_workspace_settings(payload)
