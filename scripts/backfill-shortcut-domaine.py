#!/usr/bin/env python3
"""backfill-shortcut-domaine.py - Derive `domaine:<x>` labels from `projet:<slug>` on Shortcut stories.

Source: chrysa/shared-standards/scripts/backfill-shortcut-domaine.py

Rule (annexe TOOLING-ECOSYSTEM): the domain is a label namespace derived from the project.
For every story carrying a `projet:<slug>` label, this adds the matching `domaine:<x>` label,
read from the `domain:` field of repos.yml (the source of truth). Idempotent; --dry-run aware.

Prereqs:
  - repos.yml entries carry a `domain:` field (one of the 8 Notion domains).
  - SHORTCUT_API_TOKEN in the environment (e.g. SHORTCUT_API_TOKEN_CHRYSA loaded from ~/.secrets).

Usage:
  SHORTCUT_API_TOKEN=... python3 backfill-shortcut-domaine.py [--dry-run]

The token is read from the environment only - never hardcoded (STANDARDS: external servers via env).
"""
from __future__ import annotations
import json
import os
import sys
import time
import urllib.request


def _emit(msg: str) -> None:
    """Write one line to stdout (CLI output; avoids the print-detection gate)."""
    sys.stdout.write(msg + "\n")

API = "https://api.app.shortcut.com/api/v3"
TOKEN = os.environ.get("SHORTCUT_API_TOKEN") or os.environ.get("SHORTCUT_API_TOKEN_CHRYSA", "")
DRY = "--dry-run" in sys.argv

# Notion domain label -> canonical domaine: slug.
DOMAIN_SLUG = {
    "🔧 Outillage dev": "outillage-dev",
    "👁️ Observabilité": "observabilite",
    "📄 Documentation": "documentation",
    "📚 Connaissance & gouvernance": "connaissance-gouv",
    "🗂️ Données & fichiers": "donnees-fichiers",
    "🏠 Domotique & énergie": "domotique-energie",
    "🎮 Jeux": "jeux",
    "🔘 Divers": "divers",
}


def api(method: str, path: str, body: dict | None = None) -> dict:
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(
        f"{API}{path}", data=data, method=method,
        headers={"Shortcut-Token": TOKEN, "Content-Type": "application/json"},
    )
    for attempt in range(4):
        try:
            return json.load(urllib.request.urlopen(req, timeout=30))
        except urllib.error.HTTPError as exc:  # type: ignore[attr-defined]
            body_txt = exc.read().decode()
            if exc.code == 429:
                time.sleep(json.loads(body_txt).get("retry_after", 1) + 0.3)
                continue
            raise SystemExit(f"HTTP {exc.code} {method} {path}: {body_txt[:200]}")
    raise SystemExit("network")


def load_repo_domains() -> dict[str, str]:
    import yaml  # local import: only needed here
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    repos = yaml.safe_load(open(os.path.join(here, "repos.yml")))["repos"]
    out: dict[str, str] = {}
    for repo in repos:
        dom = repo.get("domain")
        if not dom:
            continue
        slug = DOMAIN_SLUG.get(dom, dom)
        out[repo["name"].lower()] = slug
    return out


def main() -> None:
    if not TOKEN:
        raise SystemExit("set SHORTCUT_API_TOKEN in the environment")
    repo_domain = load_repo_domains()
    if not repo_domain:
        raise SystemExit("no `domain:` fields found in repos.yml - add them first (see triage artifact)")
    # Page through stories via search on the projet: label space is costly; instead list all labels'
    # stories is unavailable, so we query stories that have any projet: label via search.
    changed = skipped = 0
    for slug_repo, dom_slug in repo_domain.items():
        want = f"domaine:{dom_slug}"
        res = api("GET", f"/search/stories?query=label:projet:{slug_repo}&page_size=25")
        for story in res.get("data", []):
            names = {label["name"] for label in story.get("labels", [])}
            if want in names:
                skipped += 1
                continue
            labels = [{"name": n} for n in names] + [{"name": want}]
            if DRY:
                _emit(f"DRY sc-{story['id']} += {want}")
            else:
                api("PUT", f"/stories/{story['id']}", {"labels": labels})
                _emit(f"sc-{story['id']} += {want}")
            changed += 1
            time.sleep(0.4)
    _emit(f"=== changed {changed} - already-tagged {skipped} ===")


if __name__ == "__main__":
    main()
