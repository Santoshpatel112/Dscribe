"""Server-Sent Events (SSE) route for real-time patient & settings updates."""

import asyncio
from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.utils.realtime import broker

router = APIRouter(prefix="/api", tags=["Realtime"])


@router.get("/events", summary="Stream real-time database mutation events via SSE")
async def stream_events(request: Request) -> StreamingResponse:
    """Push live sync notifications whenever patients or settings change."""
    broker.set_loop(asyncio.get_running_loop())
    queue = broker.subscribe()

    async def event_generator():
        try:
            yield ": connected\n\n"
            while True:
                if await request.is_disconnected():
                    break
                try:
                    data = await asyncio.wait_for(queue.get(), timeout=20.0)
                    yield f"event: sync\ndata: {data}\n\n"
                except asyncio.TimeoutError:
                    yield ": keepalive\n\n"
        finally:
            broker.unsubscribe(queue)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
