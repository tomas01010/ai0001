"""Approve or reject every action before it reaches the Windows client.

Flow:
  planner proposes lines -> ApprovalGate.ask() -> HUD shows them -> user clicks
  -> approval.reply -> only an explicit "approve" lets the lines go to the client.

The gate fails closed. A timeout, a closed HUD, an unknown id, a missing or
unrecognised decision all count as a rejection. Nothing is sent unless the
decision is exactly "approve".

The HUD connects to ws://127.0.0.1:8766/ui (loopback only). Messages:

  backend -> HUD   {"type": "approval.request", "id": "<hex>", "lines": [...], "why": "..."}
  HUD -> backend   {"type": "approval.reply",   "id": "<hex>", "decision": "approve" | "reject"}
"""

from __future__ import annotations

import asyncio
import json
import uuid
from collections.abc import Awaitable, Callable

Send = Callable[[dict], Awaitable[None]]

UI_HOST = "127.0.0.1"  # loopback only; a remote HUD is not supported here
UI_PORT = 8766


class ApprovalGate:
    def __init__(self, send_to_ui: Send, timeout: float = 60.0) -> None:
        self._send = send_to_ui
        self._timeout = timeout
        self._pending: dict[str, asyncio.Future[bool]] = {}

    async def ask(self, lines: list[str], why: str = "") -> bool:
        """True only if the user approves. Returns False on every other outcome."""
        if not lines:
            return False
        req_id = uuid.uuid4().hex
        fut: asyncio.Future[bool] = asyncio.get_running_loop().create_future()
        self._pending[req_id] = fut
        try:
            await self._send({"type": "approval.request", "id": req_id, "lines": list(lines), "why": why})
            return await asyncio.wait_for(fut, self._timeout)
        except Exception:  # timeout, HUD gone, any send error: fail closed
            return False
        finally:
            self._pending.pop(req_id, None)

    def resolve(self, message: dict) -> None:
        """Feed one message from the HUD. Anything that is not a clear reply is ignored."""
        if not isinstance(message, dict) or message.get("type") != "approval.reply":
            return
        fut = self._pending.get(message.get("id"))
        if fut is None or fut.done():
            return
        fut.set_result(message.get("decision") == "approve")

    def close(self) -> None:
        """The HUD went away: reject everything still waiting."""
        for fut in self._pending.values():
            if not fut.done():
                fut.set_result(False)


async def serve_ui(gate: ApprovalGate, port: int = UI_PORT):
    """Accept the HUD on loopback. Returns the running server (close it to stop)."""
    from websockets.asyncio.server import serve

    connections: set = set()

    async def handler(ws) -> None:
        connections.add(ws)
        gate._send = lambda msg: ws.send(json.dumps(msg))  # the newest HUD gets requests
        try:
            async for raw in ws:
                try:
                    gate.resolve(json.loads(raw))
                except (ValueError, TypeError):
                    continue  # not JSON: ignored, never treated as a decision
        finally:
            connections.discard(ws)
            if not connections:
                gate.close()

    return await serve(handler, UI_HOST, port, max_size=64 << 10, origins=[None])
