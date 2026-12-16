"""FastAPI application entry point for DScribe Patient Admission Management System."""

import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database.connection import (
    close_mongo_client,
    ensure_indexes,
    ping_database,
)
from app.routes.dashboard import router as dashboard_router
from app.routes.events import router as events_router
from app.routes.patients import router as patients_router
from app.routes.settings import router as settings_router
from app.utils.realtime import broker
from app.utils.responses import register_exception_handlers

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize MongoDB indexes & SSE event loop on startup and close cleanly."""
    broker.set_loop(asyncio.get_running_loop())
    try:
        ensure_indexes()
    except Exception:
        # Health check reports degraded DB if MongoDB is unavailable at boot.
        pass
    yield
    close_mongo_client()


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "REST API for managing hospital patient admissions, ward & department "
        "distributions, discharges, and clinical records backed by MongoDB."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

register_exception_handlers(app)

app.include_router(patients_router)
app.include_router(dashboard_router)
app.include_router(settings_router)
app.include_router(events_router)


@app.get("/", tags=["Health"])
def root_status() -> dict[str, str]:
    """Basic root endpoint with API documentation link."""
    return {
        "service": settings.app_name,
        "version": settings.app_version,
        "docs": "/docs",
    }


@app.get("/api/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Report application and MongoDB connection health."""
    db_ok = ping_database()
    return {
        "status": "healthy" if db_ok else "degraded",
        "database": "connected" if db_ok else "disconnected",
        "database_name": settings.database_name,
    }
