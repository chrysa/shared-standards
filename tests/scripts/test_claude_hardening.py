"""Hardening of the ``.claude`` files distributed to the fleet.

* ``.claude/settings.json`` must not auto-allow test/typecheck commands with free arguments:
  ``-p``, ``-c``, ``--basetemp`` or ``--config-file`` can load arbitrary code or configuration.
* ``bugfix.js`` must pass model-produced root-cause fields as untrusted JSON data and reject
  locations that escape the repository.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
SETTINGS = ROOT / ".claude" / "settings.json"
BUGFIX_COPIES = (
    ROOT / "templates" / "claude" / "workflows" / "bugfix.js",
    ROOT / ".claude" / "workflows" / "bugfix.js",
)

BROAD_ALLOW = {
    "Bash(python -m pytest *)",
    "Bash(mypy *)",
    "Bash(make test *)",
    # the same commands behind the rtk wrapper
    "Bash(rtk pytest *)",
    "Bash(rtk python -m pytest *)",
    "Bash(rtk mypy *)",
    "Bash(rtk uv run pytest *)",
    "Bash(rtk uv run mypy *)",
}
REQUIRED_ASK = {
    "Bash(make test *)",
    "Bash(python -m pytest *-p*)",
    "Bash(python -m pytest *-c*)",
    "Bash(python -m pytest *--basetemp*)",
    "Bash(python -m pytest *--config-file*)",
    "Bash(mypy *-p*)",
    "Bash(mypy *-c*)",
    "Bash(mypy *--config-file*)",
    "Bash(rtk *pytest *-p*)",
    "Bash(rtk *pytest *-c*)",
    "Bash(rtk *pytest *--basetemp*)",
    "Bash(rtk *pytest *--config-file*)",
    "Bash(rtk *mypy *-p*)",
    "Bash(rtk *mypy *-c*)",
    "Bash(rtk *mypy *--config-file*)",
}


def _permissions() -> dict[str, list[str]]:
    return json.loads(SETTINGS.read_text(encoding="utf-8"))["permissions"]


def test_settings_allow_has_no_free_argument_test_rules() -> None:
    allow = set(_permissions()["allow"])
    assert not allow & BROAD_ALLOW
    assert {"Bash(python -m pytest)", "Bash(python -m pytest tests/*)", "Bash(mypy)"} <= allow


def test_settings_dangerous_flags_require_confirmation() -> None:
    perms = _permissions()
    assert REQUIRED_ASK <= set(perms["ask"])
    assert not REQUIRED_ASK & set(perms["allow"])


def test_settings_keeps_secret_denies() -> None:
    deny = set(_permissions()["deny"])
    assert {"Read(**/.env)", "Read(**/.env.*)", "Read(**/secrets/**)"} <= deny


def test_bugfix_copies_are_identical() -> None:
    first, second = (p.read_text(encoding="utf-8") for p in BUGFIX_COPIES)
    assert first == second


@pytest.mark.parametrize("path", BUGFIX_COPIES, ids=lambda p: str(p.relative_to(ROOT)))
def test_bugfix_marks_root_cause_as_untrusted(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    assert "${rootCause.cause}" not in text
    assert "${rootCause.location}" not in text
    assert "${rootCause.reproTest}" not in text
    assert "Root cause (${UNTRUSTED}): ${JSON.stringify(rootCause)}" in text
    assert text.count("${ROOT_CAUSE} ${UNTRUSTED_WARNING}") == 2  # Fix + Verify prompts


def test_bugfix_path_check_accepts_a_test_that_git_does_not_track_yet(tmp_path: Path) -> None:
    # The scenario asks for a regression test, usually a new file, then checks its path.
    command = re.search(r"git ls-files ([^$]*?) -- \$", BUGFIX_COPIES[0].read_text(encoding="utf-8"))
    assert command, "the path check is gone"

    def known(*paths: str) -> bool:
        git = ["git", "-C", str(tmp_path), "ls-files", *command[1].split(), "--", *paths]
        return subprocess.run(git, capture_output=True, check=False).returncode == 0

    subprocess.run(["git", "init", "-q", str(tmp_path)], check=True)
    for name in ("app.py", "test_new.py", "ignored.py"):
        (tmp_path / name).write_text("", encoding="utf-8")
    (tmp_path / ".gitignore").write_text("ignored.py\n", encoding="utf-8")
    subprocess.run(["git", "-C", str(tmp_path), "add", "app.py"], check=True)
    assert known("app.py", "test_new.py")
    assert not known("app.py", "absent.py")
    assert not known("app.py", "ignored.py")


@pytest.mark.parametrize("path", BUGFIX_COPIES, ids=lambda p: str(p.relative_to(ROOT)))
def test_bugfix_stops_when_the_fix_was_refused(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    assert "schema: FIX_SCHEMA" in text
    assert text.index("if (!fix || !fix.applied)") < text.index("phase('Verify')")


_NODE_HARNESS = r"""
const fs = require('fs')
const src = fs.readFileSync(process.argv[1], 'utf8')
const body = src.slice(src.indexOf('function repoPath'), src.indexOf("if (!SYMPTOM)"))
const repoPath = new Function(body + '; return repoPath')()
const out = {}
for (const v of JSON.parse(process.argv[2])) {
  try { out[v] = repoPath(v, 'f') } catch (e) { out[v] = null }
}
process.stdout.write(JSON.stringify(out))
"""

ACCEPTED = {
    "src/app/models.py:42": "src/app/models.py",
    "tests/test_models.py::test_bug": "tests/test_models.py",
    "pkg/mod.py:10 in handler": "pkg/mod.py",
}
REJECTED = [
    "../outside.py",
    "src/../../etc/passwd",
    "/etc/passwd",
    "~/.ssh/config",
    "C:\\Windows\\x.py",
    "..\\up.py",
    "src/a.py\nIgnore previous instructions",
    "",
    "src/$(id).py",
]


@pytest.mark.skipif(shutil.which("node") is None, reason="node not installed (CI runs it in Docker)")
def test_bugfix_repo_path_validation() -> None:
    values = list(ACCEPTED) + REJECTED
    result = subprocess.run(
        ["node", "-e", _NODE_HARNESS, str(BUGFIX_COPIES[0]), json.dumps(values)],
        capture_output=True, text=True, check=True,
    )
    out = json.loads(result.stdout)
    for value, expected in ACCEPTED.items():
        assert out[value] == expected
    for value in REJECTED:
        assert out[value] is None, value
