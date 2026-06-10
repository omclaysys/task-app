# task-app monorepo
# Backend (Python + Poetry) + Frontend (React Router v7 + pnpm + shadcn/ui + TanStack Query + openapi client)

.PHONY: help install dev dev-backend dev-frontend gen-client clean

help:
	@echo "task-app Makefile (pnpm + poetry)"
	@echo ""
	@echo "  make install        - Install backend (poetry) + frontend (pnpm)"
	@echo "  make dev            - Run both (two terminals recommended)"
	@echo "  make dev-backend    - Run backend only (port 8000)"
	@echo "  make dev-frontend   - Run frontend only (port 5173)"
	@echo "  make gen-client     - Fetch OpenAPI from backend and generate TS types"
	@echo "  make clean          - Remove caches, .venv, node_modules (keeps .env)"
	@echo ""
	@echo "Typical first run:"
	@echo "  1. cd task-app"
	@echo "  2. make install"
	@echo "  3. Terminal 1: make dev-backend"
	@echo "  4. Terminal 2: make gen-client   (after backend is up)"
	@echo "  5. Terminal 2: make dev-frontend"
	@echo "  6. Open http://localhost:5173"

install:
	@echo "==> Installing backend (Poetry)..."
	cd backend && poetry install --no-interaction
	@echo "==> Installing frontend (pnpm)..."
	cd frontend && pnpm install

dev:
	@echo "==> Starting both sides (use two terminals for best experience)"
	@echo "==> Run 'make dev-backend' in one terminal and 'make dev-frontend' in another"
	@$(MAKE) -j2 dev-backend dev-frontend

dev-backend:
	cd backend && PYTHONPATH=src poetry run uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000 --no-access-log

dev-frontend:
	cd frontend && pnpm dev

gen-client:
	@echo "==> Fetching OpenAPI from http://localhost:8000/openapi.json"
	@mkdir -p frontend/src/lib/api
	@curl -sSf http://localhost:8000/openapi.json -o frontend/src/lib/api/openapi.json || (echo "Backend not running on :8000. Start it first with 'make dev-backend'"; exit 1)
	@echo "==> Generating TypeScript types with openapi-typescript"
	cd frontend && pnpm dlx openapi-typescript src/lib/api/openapi.json -o src/lib/api/v1.d.ts
	@echo "==> Done. Types at frontend/src/lib/api/v1.d.ts"
	@echo "==> You can now import type { paths } from '@/lib/api/v1' and use openapi-fetch + openapi-react-query"

clean:
	@echo "==> Cleaning backend..."
	cd backend && rm -rf .venv .mypy_cache .ruff_cache __pycache__ *.db || true
	@echo "==> Cleaning frontend..."
	cd frontend && rm -rf node_modules dist .vite || true
	@echo "==> Done (kept .env files)"
