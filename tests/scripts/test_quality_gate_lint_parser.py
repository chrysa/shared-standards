"""Lint-count parser of the canonical quality gate.

Ruff reports ``Found N error(s)`` and never the word "warnings". The parser used to
match only ``N warnings``, so every ruff failure parsed to 0 and the Lint gate passed
while errors stood. quality-gatekeeper#224 restored the fix there; this test keeps the
canonical (fanned out to the fleet) from regressing again on the next sync.
"""

from __future__ import annotations

import pytest

from scripts.quality_gate import QualityGate


def _gate() -> QualityGate:
    return QualityGate.__new__(QualityGate)


@pytest.mark.parametrize(
    ("output", "expected"),
    [
        ("Found 6 errors.\n[*] 2 fixable with the `--fix` option.\n", 6),
        ("Found 1 error.\n", 1),
        ("3 warnings generated\n", 3),
        ("1 warning\n", 1),
        ("All checks passed!\n", 0),
        ("", 0),
        # Both wordings in one report: the larger count wins, nothing is undercounted.
        ("2 warnings\nFound 5 errors.\n", 5),
        ("7 warnings\nFound 1 error.\n", 7),
    ],
)
def test_lint_count_reads_ruff_and_warning_forms(output: str, expected: int) -> None:
    assert _gate()._parse_warning_count(output) == expected


def test_ruff_failure_is_never_read_as_clean() -> None:
    assert _gate()._parse_warning_count("Found 12 errors.") > 0


def test_lint_route_uses_the_ruff_count() -> None:
    assert _gate()._parse_metric("Lint", 1, "Found 4 errors.\n") == 4
