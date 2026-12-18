"""Tests for the canonical `default_language_version.python` pin (DEC-W2V35-06b).

chrysa/pre-commit-tools requires Python >= 3.14. A consumer config without the pin
lets the host/CI pre-commit pick python3.13, so the merge must add it when absent
and align it when different. Hyphenated filename → loaded by path.
"""

from __future__ import annotations

import importlib.util
from pathlib import Path

_ROOT = Path(__file__).resolve().parents[1]
_SCRIPT = _ROOT / "scripts" / "pre-commit-merge.py"


def _load():
    spec = importlib.util.spec_from_file_location("pcm_pin", _SCRIPT)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


M = _load()
BASELINE = {"default_language_version": {"python": "python3.14"}, "repos": []}


def test_absent_pin_is_a_gap_and_gets_added_first() -> None:
    target = M._load_text("repos: []\n")
    assert "default_language_version.python=python3.14" in M.missing_items(
        BASELINE, target, set()
    )
    merged = M.merge(BASELINE, target, set())
    assert list(merged)[0] == "default_language_version"
    assert merged["default_language_version"]["python"] == "python3.14"
    assert M._dump(merged).startswith("default_language_version:\n  python: python3.14\n")


def test_older_pin_is_aligned() -> None:
    target = {"default_language_version": {"python": "python3.13"}, "repos": []}
    M.merge(BASELINE, target, set())
    assert target["default_language_version"]["python"] == "python3.14"


def test_other_language_pins_are_kept() -> None:
    target = {"default_language_version": {"node": "22.0.0"}, "repos": []}
    M.merge(BASELINE, target, set())
    assert target["default_language_version"] == {"node": "22.0.0", "python": "python3.14"}


def test_canonical_pin_is_not_a_gap() -> None:
    target = {"default_language_version": {"python": "python3.14"}, "repos": []}
    gaps = M.missing_items(BASELINE, target, set())
    assert not any(g.startswith("default_language_version") for g in gaps)


def test_plain_dict_target_keeps_key_order() -> None:
    target = {"fail_fast": False, "repos": []}
    M.ensure_python_pin(target, "python3.14")
    assert list(target) == ["default_language_version", "fail_fast", "repos"]


def test_common_template_carries_the_pin() -> None:
    text = (_ROOT / "templates" / "github-config" / "pre-commit-common.yaml").read_text()
    assert text.startswith("default_language_version:\n  python: python3.14\n")
