"""Action pinning rules shared by the annexe CI audit and the SHA pinning script.

Official ``actions/*`` may use a version tag, any other third-party action needs a commit
SHA, and ``chrysa/*`` is pinned by tag, never by branch (CI-010, CI-011).
"""

from __future__ import annotations

import pytest

from scripts import ci_pin_actions_sha
from scripts.ci_annexe_audit import action_pin_violations

SHA = "36300bab3f61b84e19f32b6bd26b7897f3c7e951"


@pytest.mark.parametrize(
    argnames=("reference", "expected"),
    argvalues=[
        ("actions/checkout@v7", []),
        ("actions/checkout@v5.0.0", []),
        (f"actions/checkout@{SHA}", []),
        (f"astral-sh/setup-uv@{SHA}", []),
        ("actions/checkout@main", ["CI-010"]),
        ("actions/checkout@v7-dev", ["CI-010"]),
        ("docker/build-push-action@v6", ["CI-010"]),
        ("chrysa/github-actions/x@main", ["CI-011"]),
    ],
)
def test_audit_pin_rule(reference: str, expected: list[str]) -> None:
    assert action_pin_violations(text=f"      - uses: {reference}\n") == expected


@pytest.mark.parametrize(
    argnames=("reference", "skipped_count"),
    argvalues=[("actions/checkout@v7", 0), ("actions/checkout@main", 1)],
)
def test_pin_script_leaves_official_actions_unchanged(
    reference: str, skipped_count: int, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setattr(target=ci_pin_actions_sha, name="resolve", value=lambda action, ref: SHA)
    text = f"      - uses: {reference}\n"

    patched, skipped = ci_pin_actions_sha.pin(text=text)

    assert patched == text
    assert len(skipped) == skipped_count


def test_pin_script_still_pins_other_third_party_actions(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(target=ci_pin_actions_sha, name="resolve", value=lambda action, ref: SHA)

    patched, _ = ci_pin_actions_sha.pin(text="      - uses: docker/build-push-action@v6\n")

    assert patched == f"      - uses: docker/build-push-action@{SHA} # v6\n"
