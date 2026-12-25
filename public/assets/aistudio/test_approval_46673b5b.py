import asyncio
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from bridge.approval import ApprovalGate, serve_ui  # noqa: E402


class FakeHud:
    """Stands in for the HUD: receives requests and answers with a chosen decision."""

    def __init__(self, decision):
        self.decision = decision
        self.seen = []
        self.gate = None

    async def send(self, msg):
        self.seen.append(msg)
        if self.decision is None:
            return  # the HUD sees the request and says nothing
        reply = {"type": "approval.reply", "id": msg["id"], "decision": self.decision}
        asyncio.get_running_loop().call_soon(self.gate.resolve, reply)


class GateLogicTests(unittest.IsolatedAsyncioTestCase):
    async def test_explicit_approve_allows(self):
        hud = FakeHud("approve")
        hud.gate = ApprovalGate(hud.send, timeout=2)
        self.assertTrue(await hud.gate.ask(['click 640 360'], why="open the menu"))
        self.assertEqual(hud.seen[0]["lines"], ["click 640 360"])
        self.assertEqual(hud.seen[0]["type"], "approval.request")

    async def test_reject_blocks(self):
        hud = FakeHud("reject")
        hud.gate = ApprovalGate(hud.send, timeout=2)
        self.assertFalse(await hud.gate.ask(["type \"x\""]))

    async def test_anything_but_approve_blocks(self):
        for decision in ["APPROVE", "yes", "", None, 1, True]:
            hud = FakeHud(decision)
            hud.gate = ApprovalGate(hud.send, timeout=2)
            self.assertFalse(await hud.gate.ask(["click 1 2"]), decision)

    async def test_timeout_blocks(self):
        hud = FakeHud(None)
        gate = ApprovalGate(hud.send, timeout=0.05)
        self.assertFalse(await gate.ask(["click 1 2"]))

    async def test_no_lines_never_asks(self):
        hud = FakeHud("approve")
        hud.gate = ApprovalGate(hud.send, timeout=2)
        self.assertFalse(await hud.gate.ask([]))
        self.assertEqual(hud.seen, [])

    async def test_send_failure_blocks(self):
        async def broken(_msg):
            raise ConnectionError("no HUD")

        gate = ApprovalGate(broken, timeout=2)
        self.assertFalse(await gate.ask(["click 1 2"]))

    async def test_unknown_id_is_ignored(self):
        gate = ApprovalGate(lambda m: asyncio.sleep(0), timeout=0.05)
        gate.resolve({"type": "approval.reply", "id": "nope", "decision": "approve"})
        self.assertFalse(await gate.ask(["click 1 2"]))  # nothing was approved for it

    async def test_non_reply_messages_are_ignored(self):
        async def ignore(_msg):
            return None

        gate = ApprovalGate(ignore, timeout=0.05)
        gate.resolve({"type": "something.else", "decision": "approve"})
        gate.resolve("not even a dict")
        self.assertFalse(await gate.ask(["click 1 2"]))

    async def test_close_rejects_everything_waiting(self):
        async def ignore(_msg):
            return None

        gate = ApprovalGate(ignore, timeout=5)
        task = asyncio.create_task(gate.ask(["click 1 2"]))
        await asyncio.sleep(0.01)
        gate.close()
        self.assertFalse(await asyncio.wait_for(task, 1))


class LoopbackHudTests(unittest.IsolatedAsyncioTestCase):
    async def test_real_websocket_hud_approve_and_reject(self):
        from websockets.asyncio.client import connect

        gate = ApprovalGate(lambda m: asyncio.sleep(0), timeout=3)
        server = await serve_ui(gate, port=0)
        port = server.sockets[0].getsockname()[1]
        try:
            async with connect(f"ws://127.0.0.1:{port}/ui") as hud:
                ask_yes = asyncio.create_task(gate.ask(["click 10 10"], why="a"))
                req = json.loads(await hud.recv())
                self.assertEqual(req["type"], "approval.request")
                await hud.send(json.dumps({"type": "approval.reply", "id": req["id"], "decision": "approve"}))
                self.assertTrue(await asyncio.wait_for(ask_yes, 2))

                ask_no = asyncio.create_task(gate.ask(["click 10 10"], why="b"))
                req = json.loads(await hud.recv())
                await hud.send(json.dumps({"type": "approval.reply", "id": req["id"], "decision": "reject"}))
                self.assertFalse(await asyncio.wait_for(ask_no, 2))

                await hud.send("this is not json")  # ignored, must not crash the server
                ask_gone = asyncio.create_task(gate.ask(["click 10 10"]))
                await hud.recv()
            # HUD closed: the waiting request is rejected, nothing goes out.
            self.assertFalse(await asyncio.wait_for(ask_gone, 2))
        finally:
            server.close()
            await server.wait_closed()


if __name__ == "__main__":
    unittest.main()
