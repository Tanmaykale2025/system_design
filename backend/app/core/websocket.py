import json
import asyncio
from typing import List, Dict, Any, Optional
from fastapi import WebSocket
from datetime import datetime
from app.core.logging import logger

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket client connected. Active: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
            logger.info(f"WebSocket client disconnected. Active: {len(self.active_connections)}")

    async def broadcast(self, event_type: str, data: Optional[Dict[str, Any]] = None):
        if not self.active_connections:
            return
        payload = {
            "type": event_type,
            "data": data or {},
            "timestamp": datetime.utcnow().isoformat()
        }
        msg = json.dumps(payload)
        dead = []
        for connection in list(self.active_connections):
            try:
                await connection.send_text(msg)
            except Exception as e:
                logger.warning(f"Failed to send to client: {e}")
                dead.append(connection)
        for d in dead:
            self.disconnect(d)

    def broadcast_sync(self, event_type: str, data: Optional[Dict[str, Any]] = None):
        """Helper to broadcast from synchronous route handlers."""
        try:
            loop = asyncio.get_running_loop()
            if loop.is_running():
                asyncio.create_task(self.broadcast(event_type, data))
            else:
                loop.run_until_complete(self.broadcast(event_type, data))
        except RuntimeError:
            try:
                asyncio.run(self.broadcast(event_type, data))
            except Exception as e:
                logger.warning(f"Could not broadcast sync event: {e}")

manager = ConnectionManager()
