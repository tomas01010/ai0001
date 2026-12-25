import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from bridge.ink_adapter import adapt_commands, judge  # noqa: E402

NO_DRAW = set()
DRAW = {"draw"}


def cmd(line, cmd_id="0001"):
    return {"cmd_id": cmd_id, "line": line, "mode": "dry-run"}


class InkAdapterTests(unittest.TestCase):
    def test_circle_is_removed_for_a_client_without_draw(self):
        kept, notes = adapt_commands([cmd("circle 40 18 10")], NO_DRAW)
        self.assertEqual(kept, [])
        self.assertEqual(len(notes), 1)
        self.assertIn("circle", notes[0])

    def test_every_v1_ink_line_is_removed_without_draw(self):
        lines = ["circle 40 18 10", "arrow 10 80 40 18", "highlight 1 2 3 4", "clear"]
        kept, _ = adapt_commands([cmd(l, str(i)) for i, l in enumerate(lines)], NO_DRAW)
        self.assertEqual(kept, [])

    def test_ordinary_lines_pass_through_unchanged(self):
        batch = [cmd("click 640 360"), cmd('type "hello"'), cmd("press cmd+t"), cmd("point 10 20")]
        kept, notes = adapt_commands(batch, NO_DRAW)
        self.assertEqual(kept, batch)
        self.assertEqual(notes, [])

    def test_drawing_is_kept_when_the_client_draws(self):
        batch = [cmd("circle 40 18 10"), cmd('box 1 2 3 4 "Total"'), cmd("answer \"done\"")]
        kept, notes = adapt_commands(batch, DRAW)
        self.assertEqual(kept, batch)
        self.assertEqual(notes, [])

    def test_full_drawing_set_is_removed_without_draw(self):
        for line in ['box 1 2 3 4 "x"', "ellipse 1 2 3 4", 'label 5 6 "hi"', "pen 1 2 3 4", "erase @a1"]:
            self.assertFalse(judge(line, NO_DRAW).send, line)

    def test_malformed_ink_line_is_refused_and_reported(self):
        v = judge("circle 40 18", NO_DRAW)
        self.assertFalse(v.send)
        self.assertIn("too few numbers", v.note)

    def test_notes_are_not_repeated(self):
        batch = [cmd("circle 1 2 3", "1"), cmd("circle 4 5 6", "2"), cmd("clear", "3")]
        _, notes = adapt_commands(batch, NO_DRAW)
        self.assertEqual(len(notes), 2)  # circle once, clear once

    def test_command_fields_survive(self):
        original = {"cmd_id": "9", "line": "circle 1 2 3", "seq": 4, "frame_seq": 4, "mode": "dry-run"}
        kept, _ = adapt_commands([original, {"cmd_id": "10", "line": "click 1 2", "seq": 5}], NO_DRAW)
        self.assertEqual(kept, [{"cmd_id": "10", "line": "click 1 2", "seq": 5}])

    def test_unknown_verbs_are_not_rewritten(self):
        # Not a drawing line: the client decides (it refuses unknown verbs itself).
        self.assertTrue(judge("frobnicate 1 2", NO_DRAW).send)


if __name__ == "__main__":
    unittest.main()
