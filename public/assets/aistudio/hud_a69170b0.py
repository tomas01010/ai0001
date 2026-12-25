"""Approval HUD for the Windows bridge. Tkinter only: no GPU, no extra packages.

Run it with the backend already listening:

    python -m bridge.hud

It shows each proposed action with its exact lines, and Approve / Reject buttons.
Nothing is sent to the Windows client from here: the decision goes back to the
backend, which sends the lines only on "approve". Closing the window rejects.
"""

from __future__ import annotations

import json
import queue
import threading
import tkinter as tk

from websockets.sync.client import connect

HUD_URL = "ws://127.0.0.1:8766/ui"


class Hud:
    def __init__(self, url: str = HUD_URL) -> None:
        self.url = url
        self.inbox: queue.Queue[dict] = queue.Queue()
        self.outbox: queue.Queue[str] = queue.Queue()
        self.current: dict | None = None
        self.root = tk.Tk()
        self.root.title("Freefall approval")
        self.root.attributes("-topmost", True)
        self.root.attributes("-alpha", 0.94)
        self.root.geometry("460x240+40+40")
        self.root.protocol("WM_DELETE_WINDOW", self._closing)

        self.why = tk.Label(self.root, text="Waiting for an action...", anchor="w",
                            justify="left", wraplength=430, font=("Segoe UI", 10, "bold"))
        self.why.pack(fill="x", padx=12, pady=(12, 4))
        self.lines = tk.Label(self.root, text="", anchor="w", justify="left", wraplength=430,
                              font=("Consolas", 10))
        self.lines.pack(fill="both", expand=True, padx=12)
        bar = tk.Frame(self.root)
        bar.pack(fill="x", padx=12, pady=12)
        self.reject_btn = tk.Button(bar, text="Reject", width=12, command=lambda: self._decide("reject"))
        self.reject_btn.pack(side="right", padx=(6, 0))
        self.approve_btn = tk.Button(bar, text="Approve", width=12, command=lambda: self._decide("approve"))
        self.approve_btn.pack(side="right")
        self._set_buttons(False)

        threading.Thread(target=self._socket_loop, daemon=True).start()
        self.root.after(100, self._poll)

    # ---- UI thread ----
    def _set_buttons(self, enabled: bool) -> None:
        state = "normal" if enabled else "disabled"
        self.approve_btn.configure(state=state)
        self.reject_btn.configure(state=state)

    def _show(self, req: dict) -> None:
        self.current = req
        self.why.configure(text=req.get("why") or "The assistant wants to do this:")
        self.lines.configure(text="\n".join(req.get("lines", [])) or "(no lines)")
        self._set_buttons(True)
        self.root.deiconify()
        self.root.lift()

    def _decide(self, decision: str) -> None:
        if not self.current:
            return
        self.outbox.put(json.dumps({"type": "approval.reply", "id": self.current["id"],
                                    "decision": decision}))
        self.current = None
        self.why.configure(text="Sent. Waiting for the next action...")
        self.lines.configure(text="")
        self._set_buttons(False)

    def _closing(self) -> None:
        self._decide("reject")  # closing never approves
        self.root.destroy()

    def _poll(self) -> None:
        try:
            while True:
                msg = self.inbox.get_nowait()
                if msg.get("type") == "approval.request":
                    self._show(msg)
                elif msg.get("type") == "hud.status":
                    self.current = None
                    self.why.configure(text=msg.get("text", ""))
                    self.lines.configure(text="")
                    self._set_buttons(False)
        except queue.Empty:
            pass
        self.root.after(100, self._poll)

    # ---- socket thread ----
    def _socket_loop(self) -> None:
        try:
            with connect(self.url) as ws:
                while True:
                    try:
                        out = self.outbox.get(timeout=0.1)
                        ws.send(out)
                    except queue.Empty:
                        pass
                    try:
                        raw = ws.recv(timeout=0.1)
                    except TimeoutError:
                        continue
                    try:
                        self.inbox.put(json.loads(raw))
                    except ValueError:
                        continue
        except Exception as exc:  # backend not running: say so, never approve
            self.inbox.put({"type": "hud.status",
                            "text": f"No backend at {self.url} ({type(exc).__name__}). Nothing will run."})

    def run(self) -> None:
        self.root.mainloop()


def main() -> None:
    Hud().run()


if __name__ == "__main__":
    main()
