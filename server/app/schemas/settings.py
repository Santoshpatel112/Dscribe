"""Pydantic schemas for MongoDB-backed workspace settings."""

from typing import Literal
from pydantic import BaseModel, Field


class WorkspaceSettingsUpdate(BaseModel):
    """Schema for updating workspace UI preferences in MongoDB."""

    default_page_size: Literal[10, 20, 50] = Field(
        default=10, description="Default number of rows per page"
    )
    table_density: Literal["comfortable", "compact"] = Field(
        default="comfortable", description="Patient table row density"
    )
    sidebar_collapsed: bool = Field(
        default=False, description="Whether the left desktop sidebar starts collapsed"
    )
    theme_preference: Literal["system", "light", "dark"] = Field(
        default="system", description="Preferred color theme"
    )


class WorkspaceSettingsOut(WorkspaceSettingsUpdate):
    """Serialized workspace settings stored in MongoDB."""

    updated_at: str
