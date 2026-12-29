#!/usr/bin/env python3
"""Tests for render_gate_strip — the invariants, not the formatting.

Run:  python3 scripts/tests/test_render_gate_strip.py -v
"""

import os
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import render_gate_strip as R  # noqa: E402

NOW = datetime(2026, 11, 24, 18, 0, 0, tzinfo=timezone.utc)


def stamp(dt):
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


def gate_line(dt, status="NO_TRADE"):
    return (f"{stamp(dt)} | 1358 obs | correlation -0.0116 | p=0.68 | "
            f"OOS -0.0007 | cost 4.11% | edge zero | status {status}")


PAPER = ('{"kind":"PAPER","starting_balance":100000.0,"balance":99004.0,'
         '"open_positions":[],"closed_trades":[{"result":"SL","pnl":-996.0,'
         '"entry":3618.0,"exit":3606.0,"lot":0.83}]}')


def payload(edge, paper=PAPER, verdict="NO_TRADE", mode="paper"):
    return R.build_payload(verdict, mode, edge, paper, now=NOW)


class TemporalProvenance(unittest.TestCase):
    """B-01: a stamp we cannot trust must not be published."""

    def test_future_stamp_is_withheld(self):
        # exactly today's defect: local time written with a Z suffix (+8h)
        p = payload(gate_line(NOW + timedelta(hours=8)))
        self.assertEqual(p["status"], "WITHHELD")
        self.assertEqual(p["withheld_reason"], "timestamp_in_future")
        self.assertAlmostEqual(p["clock_skew_seconds"], 28800, delta=2)

    def test_small_skew_tolerated(self):
        p = payload(gate_line(NOW + timedelta(seconds=30)))
        self.assertEqual(p["status"], "EMITTED")

    def test_naive_stamp_is_not_utc(self):
        p = payload("2026-11-24T18:00:00 | 1358 obs | status NO_TRADE")
        self.assertEqual(p["status"], "UNKNOWN")
        self.assertEqual(p["withheld_reason"], "edge_gate_timestamp_unparsable")

    def test_garbage_stamp_is_unknown(self):
        p = payload("not-a-timestamp | 1358 obs")
        self.assertEqual(p["status"], "UNKNOWN")

    def test_stale_but_real_is_published_and_labelled(self):
        p = payload(gate_line(NOW - timedelta(hours=7)))
        self.assertEqual(p["status"], "EMITTED")
        self.assertEqual(p["freshness"], "STALE")

    def test_fresh_is_live(self):
        p = payload(gate_line(NOW - timedelta(minutes=2)))
        self.assertEqual(p["status"], "EMITTED")
        self.assertEqual(p["freshness"], "LIVE")


class ObserveFailedIsNotEmpty(unittest.TestCase):
    """Test #7 applied to a public surface."""

    def test_missing_edge_gate_is_unknown_not_zero(self):
        p = payload(None)
        self.assertEqual(p["status"], "UNKNOWN")
        self.assertEqual(p["withheld_reason"], "edge_gate_unavailable")
        self.assertIsNone(p["edge"])

    def test_unreadable_paper_is_unavailable_not_zero_trades(self):
        p = payload(gate_line(NOW - timedelta(minutes=1)), paper=None)
        self.assertEqual(p["paper"], {"status": "unavailable"})
        self.assertNotIn("closed_trades", p["paper"])

    def test_corrupt_paper_is_unparsable(self):
        p = payload(gate_line(NOW - timedelta(minutes=1)), paper="{not json")
        self.assertEqual(p["paper"]["status"], "unparsable")

    def test_missing_verdict_is_unknown(self):
        p = payload(gate_line(NOW - timedelta(minutes=1)), verdict=None)
        self.assertEqual(p["status"], "UNKNOWN")
        self.assertEqual(p["withheld_reason"], "verdict_unavailable")


class Rendering(unittest.TestCase):

    def test_payload_carries_friction_disclosure(self):
        p = payload(gate_line(NOW - timedelta(minutes=1)))
        self.assertIn("NONE", p["paper"]["friction_model"])
        self.assertEqual(p["paper"]["last_pnl"], -996.0)
        self.assertFalse(p["paper"]["intent_id_present"])

    def test_block_is_valid_json_ld(self):
        import json
        p = payload(gate_line(NOW - timedelta(minutes=1)))
        block = R.render_block(p)
        inner = block.split(">", 1)[1].rsplit("</script>", 1)[0]
        self.assertEqual(json.loads(inner)["gate"]["verdict"], "NO_TRADE")

    def test_apply_is_idempotent_and_inserts_once(self):
        html = "<html><body><p>x</p></body></html>"
        block = R.render_block(payload(gate_line(NOW - timedelta(minutes=1))))
        once = R.apply_to_html(html, block)
        twice = R.apply_to_html(once, block)
        self.assertEqual(once.count(R.BLOCK_ID), 1)
        self.assertEqual(twice.count(R.BLOCK_ID), 1)
        self.assertEqual(once, twice)

    def test_apply_does_not_touch_reality_packet(self):
        html = ('<html><body><script id="wealth-reality-packet" '
                'type="application/ld+json">{"a":1}</script></body></html>')
        block = R.render_block(payload(gate_line(NOW - timedelta(minutes=1))))
        out = R.apply_to_html(html, block)
        self.assertIn('id="wealth-reality-packet"', out)
        self.assertIn('{"a":1}', out)


class WriteGate(unittest.TestCase):

    def test_write_refused_when_withheld(self):
        with tempfile.TemporaryDirectory() as d:
            edge = os.path.join(d, "EDGE_GATE")
            page = os.path.join(d, "gold.html")
            with open(edge, "w") as fh:
                fh.write(gate_line(datetime.now(timezone.utc) + timedelta(hours=8)))
            with open(page, "w") as fh:
                fh.write("<html><body></body></html>")
            with open(page) as fh:
                before = fh.read()
            rc = R.main(["--edge-gate", edge, "--paper", edge,
                         "--write", page])
            self.assertEqual(rc, 3)
            with open(page) as fh:
                self.assertEqual(fh.read(), before)   # untouched


if __name__ == "__main__":
    unittest.main(verbosity=2)
