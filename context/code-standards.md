# Code Standards

## General

Apply [project rules](../AGENTS.md), including Python restrictions and Google-style docstrings. Keep extraction, retrieval, generation and scoring independently understandable. Explain changes to model settings and measure their impact with comparable inputs.

## TypeScript

Keep `strict` and `noEmit` enabled. Use precise types and validate unknown external data before trusting it. `@/*` resolves from `frontend/`.

## Next.js

Follow [frontend instructions](../frontend/AGENTS.md) and the installed Next guides. Preserve App Router conventions. Keep browser-only interactivity scoped to the components that require it. Keep provider credentials out of browser code.

## Styling

Use Tailwind utilities and the existing CSS theme mappings. Consult [UI context](ui-context.md) before changing typography, color or responsive behavior.

## API Routes

No HTTP routes exist. The current interface is `main.py`. Preserve command validation, JSON output and separate error diagnostics. Keep Pydantic data contracts explicit. Define authentication, document access and input validation before exposing a network interface.

## Data and Storage

Preserve immutable chunk and answer models, relative source IDs and optional page numbers. Keep model inputs separate from reference answers. Use exclusive creation for evaluation reports so concurrent runs cannot overwrite each other.

## File Organization

- `backend/app/` holds Python modules with provider setup in `main.py`.
- `backend/test_files/` contains local documents, evaluation datasets and results.
- `frontend/app/` holds routes, layout and global CSS.
- `frontend/public/` holds static assets.
