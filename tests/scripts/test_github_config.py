"""The GitHub config a repo receives: hand-tuned files stay, the shared reviewer list follows the template."""

from __future__ import annotations

import subprocess
from pathlib import Path

import pytest

_ROOT = Path(__file__).resolve().parents[2]
_SCRIPT = _ROOT / "scripts" / "apply-ci-process.sh"
_TEMPLATE = (_ROOT / "templates" / "github-config" / "auto_assign.yml").read_text(encoding="utf-8")
_OLD_REVIEWERS = "addReviewers: true\nreviewers:\n  - former-maintainer\n  - chrysa\n"


def _apply(repo: Path, *flags: str) -> str:
    done = subprocess.run(
        ["bash", str(_SCRIPT), *flags, str(repo)],
        capture_output=True,
        text=True,
        cwd=_ROOT,
        check=False,
    )
    assert done.returncode == 0, done.stderr
    return done.stdout


@pytest.fixture
def github(tmp_path: Path) -> Path:
    """The .github folder of a repo that already has its own labels and an old reviewer list."""
    folder = tmp_path / "consumer" / ".github"
    folder.mkdir(parents=True)
    subprocess.run(["git", "init", "-q", str(folder.parent)], check=True)  # the script skips anything else
    (folder / "auto_assign.yml").write_text(_OLD_REVIEWERS, encoding="utf-8")
    (folder / "labeler.yml").write_text("own-label: [src/**]\n", encoding="utf-8")
    return folder


def test_reviewer_list_follows_the_template(github: Path) -> None:
    _apply(github.parent)
    assert (github / "auto_assign.yml").read_text(encoding="utf-8") == _TEMPLATE


def test_hand_tuned_labels_are_kept(github: Path) -> None:
    _apply(github.parent)
    assert (github / "labeler.yml").read_text(encoding="utf-8") == "own-label: [src/**]\n"


def test_second_run_has_nothing_to_refresh(github: Path) -> None:
    _apply(github.parent)
    assert ".github/auto_assign.yml exists" in _apply(github.parent)


def test_dry_run_announces_the_refresh_without_writing(github: Path) -> None:
    assert "Copierait .github/auto_assign.yml" in _apply(github.parent, "--dry-run")
    assert (github / "auto_assign.yml").read_text(encoding="utf-8") == _OLD_REVIEWERS
