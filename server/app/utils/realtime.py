"""In-process real-time Server-Sent Events (SSE) broadcaster for live UI sync."""

import asyncio
import json
import threading
from typing import Any, Optional


class RealtimeBroker:
    """Thread-safe pub/sub broker bridging sync MongoDB mutations to async SSE streams."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._subscribers: set[asyncio.Queue[str]] = set()
        self._loop: Optional[asyncio.AbstractEventLoop] = None

    def set_loop(self, loop: asyncio.AbstractEventLoop) -> None:
        with self._lock:
            self._loop = loop

    def subscribe(self) -> asyncio.Queue[str]:
        queue: asyncio.Queue[str] = asyncio.Queue(maxsize=64)
        with self._lock:
            self._subscribers.add(queue)
        return queue

    def unsubscribe(self, queue: asyncio.Queue[str]) -> None:
        with self._lock:
            self._subscribers.discard(queue)

    def publish(self, event_type: str, payload: Optional[dict[str, Any]] = None) -> None:
        """Broadcast a JSON event to all active SSE clients without blocking callers."""
        message = json.dumps({"type": event_type, **(payload or {})})
        with self._lock:
            loop = self._loop
            subscribers = list(self._subscribers)

        if not subscribers or loop is None or loop.is_closed():
            return

        def _enqueue() -> None:
            for queue in subscribers:
                try:
                    if queue.full():
                        queue.get_nowait()
                    queue.put_nowait(message)
                except Exception:
                    pass

        try:
            running_loop = asyncio.get_running_loop()
        except RuntimeError:
            running_loop = None

        if running_loop is loop:
            _enqueue()
        else:
            loop.call_soon_threadsafe(_enqueue)


broker = RealtimeBroker()
