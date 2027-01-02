# Code Standards

## General

Apply [project rules](../AGENTS.md), including Python restrictions and Google-style docstrings. Keep extraction, retrieval, generation and scoring independently understandable. Explain changes to model settings and measure their impact with comparable inputs.

## TypeScript

Keep `strict` and `noEmit` enabled. Use precise types and validate unknown external data before trusting it. `@/*` resolves from `frontend/`.

## Next.js

Follow [frontend instructions](../frontend/AGENTS.md) and the installed Next guides. Preserve App Router conventions. Keep browser-only interactivity scoped to the components that require it. Keep provider credentials out of browser code.

## Styling

Use Tailwind utilities. Consult [UI context](ui-context.md) before changing typography, color or responsive behavior.

## API Routes

`main.py` holds the one route, `POST /api/ask`, and the CLI. Preserve command validation, JSON output and separate error diagnostics. Keep Pydantic data contracts explicit. The route is for loopback use only. Define authentication and per-user document access before exposing it further.

## Data and Storage

Preserve immutable chunk and answer models, relative source IDs and optional page numbers. Keep model inputs separate from reference answers. Use exclusive creation for evaluation reports so concurrent runs cannot overwrite each other.

## File Organization

- `backend/app/` holds Python modules with provider setup in `main.py`.
- `backend/test_files/` contains local documents, evaluation datasets and results.
- `frontend/app/` holds routes, layout and global CSS.
- `frontend/lib/supabase/` holds the Supabase clients.
- `frontend/public/` holds static assets.
