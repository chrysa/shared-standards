#!/usr/bin/env bash
# install-dev-tools.sh
# Bootstrap dev tooling Debian/Ubuntu pour stack chrysa : rtk + graphify + gh + pre-commit
# Source canonique : shared-standards/scripts/setup/
# repomix : optionnel, pending arbitrage P1 — section commentée en bas

set -euo pipefail

# ============================================================
# Helpers
# ============================================================

info() { echo -e "\033[36m→\033[0m $1"; }
ok()   { echo -e "\033[32m✓\033[0m $1"; }
warn() { echo -e "\033[33m⚠\033[0m $1"; }
die()  { echo -e "\033[31m✗\033[0m $1" >&2; exit 1; }
has_cmd() { command -v "$1" >/dev/null 2>&1; }

# ============================================================
# Logging
# ============================================================

LOG_FILE="/tmp/install-dev-tools.log"
exec > >(tee -a "$LOG_FILE") 2>&1

echo ""
echo "============================================="
echo "  CHRYSA DEV TOOLS - DEBIAN/UBUNTU"
echo "  rtk + graphify + gh + pre-commit"
echo "============================================="
echo ""

# 1. Prérequis système
info "Mise à jour apt + paquets système..."
sudo apt update
sudo apt install -y \
    curl git build-essential \
    pkg-config libssl-dev \
    python3 python3-pip python3-venv \
    ca-certificates jq
ok "Paquets système prêts"

# 2. GitHub CLI (gh)
if ! has_cmd gh; then
    info "Installation GitHub CLI..."
    curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
        | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
    sudo chmod go+r /usr/share/keyrings/githubcli-archive-keyring.gpg
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
        | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
    sudo apt update
    sudo apt install -y gh
fi
ok "gh prêt"

# 3. uv (remplace pipx : outils Python via `uv tool install`, versions épinglées)
UV_VERSION="${UV_VERSION:-0.13.15}"
if ! has_cmd uv; then
    info "Installation uv ${UV_VERSION}..."
    curl -LsSf "https://astral.sh/uv/${UV_VERSION}/install.sh" | sh
fi

export PATH="$HOME/.local/bin:$PATH"
uv tool update-shell >/dev/null 2>&1 || true
ok "uv prêt"

# 4. rtk — depuis GitHub Releases (rtk-ai/rtk)
# ⚠️  NE PAS utiliser `cargo install rtk` : installe Rust Type Kit (mauvais paquet)
#     Le rtk chrysa vient de github.com/rtk-ai/rtk
info "Installation rtk depuis github.com/rtk-ai/rtk..."

# Édition rtk-oss : Apache-2.0 seule. Depuis la 1.0 (13/10/2026), l'édition par défaut « rtk » embarque le moteur
# engine/ sous BUSL-1.1 (non open source) ; rtk-oss garde le même binaire et les mêmes hooks, sans ce moteur.
RTK_VERSION="${RTK_VERSION:-$(curl -sSf https://api.github.com/repos/rtk-ai/rtk/releases/latest \
    | python3 -c "import sys, json; print(json.load(sys.stdin)['tag_name'])")}"

if [[ -z "${RTK_VERSION}" ]]; then
    die "Impossible de récupérer la version rtk depuis GitHub API"
fi
# La version entre telle quelle dans l'URL : un format libre (ex. « ../ ») pourrait viser un autre dépôt.
if [[ ! "${RTK_VERSION}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    die "RTK_VERSION invalide (attendu vX.Y.Z) : ${RTK_VERSION}"
fi

case "$(uname -m)" in
    x86_64)  RTK_TARGET="x86_64-unknown-linux-musl" ;;
    aarch64) RTK_TARGET="aarch64-unknown-linux-gnu" ;;
    *)       die "Architecture $(uname -m) non publiée par rtk-ai/rtk" ;;
esac
RTK_ASSET="rtk-oss-${RTK_TARGET}.tar.gz"
RTK_BASE="https://github.com/rtk-ai/rtk/releases/download/${RTK_VERSION}"
RTK_TMP="$(mktemp -d)"
trap 'rm -rf "$RTK_TMP"' EXIT

curl --proto '=https' --proto-redir '=https' -sSfL "${RTK_BASE}/${RTK_ASSET}" -o "${RTK_TMP}/${RTK_ASSET}" \
    || die "Téléchargement rtk échoué — vérifier les assets sur github.com/rtk-ai/rtk/releases"
curl --proto '=https' --proto-redir '=https' -sSfL "${RTK_BASE}/checksums.txt" -o "${RTK_TMP}/checksums.txt" \
    || die "checksums.txt introuvable pour rtk ${RTK_VERSION}"
# Nom d'asset comparé à l'identique (pas de regex) ; exactement une entrée attendue.
(cd "$RTK_TMP" && tr -d '\r' < checksums.txt \
    | awk -v a="$RTK_ASSET" 'NF == 2 && $2 == a { print; n++ } END { exit n != 1 }' \
    | sha256sum -c --status) \
    || die "Somme de contrôle rtk invalide ou entrée ${RTK_ASSET} absente/ambiguë — téléchargement refusé"
tar -xzf "${RTK_TMP}/${RTK_ASSET}" -C "$RTK_TMP" --no-same-owner --no-same-permissions rtk \
    || die "Archive rtk inattendue (membre « rtk » absent à la racine)"
[[ -f "${RTK_TMP}/rtk" && ! -L "${RTK_TMP}/rtk" ]] \
    || die "Membre rtk invalide (lien symbolique ou non-fichier) — installation refusée"
install -m 0755 "${RTK_TMP}/rtk" "$HOME/.local/bin/rtk"

if ! has_cmd rtk; then
    die "rtk introuvable après installation"
fi
ok "rtk-oss ${RTK_VERSION} installé"

info "Initialisation rtk (hook global Claude Code)..."
rtk init -g --auto-patch
ok "rtk init done"

# 5. graphify
info "Installation graphify (PyPI=graphifyy, CLI=graphify)..."
uv tool install --force "graphifyy==${GRAPHIFYY_VERSION:-0.9.130}"

if ! has_cmd graphify; then
    warn "graphify pas détecté — relancer le shell puis tester 'graphify --help'"
else
    ok "graphify installé"
fi

# 6. pre-commit
info "Installation pre-commit..."
uv tool install --force "pre-commit==${PRE_COMMIT_VERSION:-4.7.0}"

has_cmd pre-commit && ok "pre-commit installé" || warn "pre-commit non détecté"

# 7. repomix (optionnel — pending arbitrage P1)
# Décommenter UNIQUEMENT après décision OUI sur l'arbitrage
#
# info "Installation repomix..."
# uv tool install repomix
# has_cmd repomix && ok "repomix installé"

# Récap
echo ""
echo "============== RÉCAP =============="

status() {
    if has_cmd "$2"; then
        echo -e "  \033[32m✓\033[0m $1"
    else
        echo -e "  \033[31m✗\033[0m $1 (non détecté — relancer le shell ?)"
    fi
}

status "python3"     "python3"
status "uv"          "uv"
status "gh"          "gh"
status "jq"          "jq"
status "rtk"         "rtk"
status "graphify"    "graphify"
status "pre-commit"  "pre-commit"

echo ""
echo "Log : $LOG_FILE"
echo ""
echo "Tests :"
echo "  rtk --help"
echo "  graphify --help"
echo "  gh --version"
echo "  pre-commit --version"
echo ""
echo "Auth GitHub :"
echo "  gh auth login"
echo "  gh auth switch -u chrysa"
echo ""
