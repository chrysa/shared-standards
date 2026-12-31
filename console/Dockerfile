# syntax=docker/dockerfile:1
# Multi-stage: build the SPA with Node, run the API with Python 3.14.

# ── web-builder: compile the React SPA into standards_console/web_dist ──────────
FROM node:22-alpine AS web-builder
WORKDIR /web
RUN corepack enable
COPY web/package.json web/pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY web/ ./
RUN pnpm build

# ── base: shared Python runtime ────────────────────────────────────────────────
FROM python:3.14-slim AS base
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 \
    PATH="/opt/venv/bin:$PATH"

# ── builder: install the backend into a venv from the committed uv.lock ────────
# uv native (UV-STANDARD): same CPython base (trixie), so /opt/venv copies cleanly
# into the python:3.14-slim production stage.
FROM ghcr.io/astral-sh/uv:0.13.15-python3.14-trixie-slim AS builder
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 \
    PATH="/opt/venv/bin:$PATH" \
    UV_LINK_MODE=copy \
    UV_NO_CACHE=1 \
    UV_PROJECT_ENVIRONMENT=/opt/venv
COPY pyproject.toml uv.lock README.md ./
COPY standards_console/ ./standards_console/
RUN uv lock --check && uv sync --locked --no-dev --no-editable

# ── production: minimal image, non-root ────────────────────────────────────────
FROM base AS production
RUN useradd --create-home --uid 10001 app
COPY --from=builder /opt/venv /opt/venv
COPY --from=builder /standards_console /app/standards_console
COPY --from=web-builder /standards_console/web_dist /app/standards_console/web_dist
WORKDIR /app
USER app
EXPOSE 8765
ENV CONSOLE_HOST=0.0.0.0
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD ["bash", "-c", "exec 3<>/dev/tcp/127.0.0.1/8765 && printf 'GET /api/health HTTP/1.0\\r\\nHost: localhost\\r\\n\\r\\n' >&3 && head -n1 <&3 | grep -q ' 200 '"]
CMD ["standards-console"]

# ── dev: include dev deps + source for live work ───────────────────────────────
FROM builder AS dev
RUN uv sync --locked --extra dev
COPY tests/ ./tests/
CMD ["standards-console"]
