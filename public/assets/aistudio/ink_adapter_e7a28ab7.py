"""Keep drawing lines away from clients that cannot draw.

The brain sends the four v1 ink lines (circle, arrow, highlight, clear) to every
client, and the full drawing set to clients that advertise the `draw` capability.
The Windows client in this repo does not draw. The unpatched freefall-windows.exe
rejects `circle` with `bad_command: unknown verb circle`, and that ends the batch.

This adapter sits on the backend side, between the planner and the websocket.
For a client without `draw` it removes every drawing line, so the batch never
contains a line the client rejects. The model is told what was left out, so it
does not believe something was shown. Ordinary lines pass through unchanged.

Use it on each `computer.commands` payload before it is sent:

    cmds, notes = adapt_commands(payload["cmds"], capabilities)
"""

from __future__ import annotations

import re
from dataclasses import dataclass

# Verbs the brain can send to every client (protocol x-draw, "without it only ...").
V1_INK = {"circle": 3, "arrow": 4, "highlight": 4, "clear": 0}

# The rest of the drawing set. Only clients with the `draw` capability get these.
DRAW_ONLY = {
    "box", "ellipse", "line", "stroke", "step", "label", "card", "text",
    "pen", "marker", "erase", "answer",
}

DRAW_VERBS = set(V1_INK) | DRAW_ONLY

_VERB = re.compile(r"\s*([A-Za-z_]+)")
_INT = re.compile(r"-?\d+(\.\d+)?$")


@dataclass(frozen=True)
class Verdict:
    send: bool
    note: str | None = None


def verb_of(line: str) -> str:
    m = _VERB.match(line)
    return m.group(1).lower() if m else ""


def _has_numbers(line: str, count: int) -> bool:
    """The first `count` tokens after the verb are numbers (labels may follow)."""
    tokens = re.split(r"[\s,]+", line.strip())[1:]
    tokens = [t for t in tokens if t]
    return len(tokens) >= count and all(_INT.match(t) for t in tokens[:count])


def judge(line: str, capabilities: set[str]) -> Verdict:
    """Whether one line may go to a client with these capabilities."""
    verb = verb_of(line)
    if verb not in DRAW_VERBS:
        return Verdict(True)  # not a drawing line: nothing to do
    if "draw" in capabilities:
        return Verdict(True)  # the client draws the full set
    if verb in V1_INK and not _has_numbers(line, V1_INK[verb]):
        return Verdict(False, f"a {verb} line had too few numbers and was not sent")
    return Verdict(False, f"this client cannot draw ({verb} was not shown)")


def adapt_commands(cmds: list[dict], capabilities: set[str]) -> tuple[list[dict], list[str]]:
    """Return the commands a client may receive, and notes for the model.

    Each command keeps every field it had (cmd_id, seq, mode, target, ...).
    Notes come back once per distinct reason, so the model is not flooded.
    """
    kept: list[dict] = []
    notes: list[str] = []
    for cmd in cmds:
        verdict = judge(cmd.get("line", ""), capabilities)
        if verdict.send:
            kept.append(cmd)
        elif verdict.note and verdict.note not in notes:
            notes.append(verdict.note)
    return kept, notes
