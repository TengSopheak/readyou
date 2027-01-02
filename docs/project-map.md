# ReadYou project map

Paths start at the workspace root. Read [project instructions](../AGENTS.md) and the relevant [backend](../backend/AGENTS.md) or [frontend](../frontend/AGENTS.md) guidance. The workspace root is one Git repository.

The [root README](../README.md) covers setup, running, the API and troubleshooting. Update it when commands, package versions or the API contract change.

## Where to change what

| Task | Start here | Check alongside |
| --- | --- | --- |
| Trace command settings, model choice or JSON output | `backend/app/main.py` | `RunSettings`, root `.env.example`, [provider boundaries](../context/architecture.md) |
| Change formats, passage size or overlap | `backend/app/ingestion.py` | `load_chunks`, `Chunk` provenance and CLI defaults |
| Investigate poor retrieval | `backend/app/rag.py` | `RAGPipeline.retrieve`, embedding setup in `main.py`, retrieval-only scores |
| Investigate unsupported answers | `backend/app/rag.py` | `SYSTEM_PROMPT`, `NO_ANSWER`, `answer`, faithfulness in `evaluation.py` |
| Change metrics or report formats | `backend/app/evaluation.py` | `backend/test_files/questions.jsonl` and `backend/test_files/questions_two_documents.jsonl`, report consumers in `main.py` |
| Change landing page sections, copy or metadata | `frontend/app/page.tsx`, `frontend/app/evidence.tsx` (claim check) and `frontend/app/layout.tsx` | [UI context](../context/ui-context.md), `frontend/app/favicon.ico` |
| Change the question box, answers or document picker | `frontend/app/ask.tsx` | `frontend/app/samples.ts`, [UI context](../context/ui-context.md) |
| Change the landscape and its motion | `frontend/app/scene.tsx` and the motion block in `frontend/app/globals.css` | `frontend/public/cove.svg`, `frontend/public/cove-dusk.svg`, [UI context](../context/ui-context.md) |
| Change the How it works drawings | `frontend/app/diagrams.tsx` and `frontend/app/play.tsx` | [UI context](../context/ui-context.md) |
| Change the lighthouse or its 28 of 30 figure | `frontend/app/lighthouse.tsx` | Measurement in [progress](../context/progress-tracker.md) |
| Change the map of where text goes | `frontend/app/crossing.tsx` and `Boat` in `frontend/app/scene.tsx` | [Provider boundaries](../context/architecture.md) |
| Change the gull, seal or mooring post | `frontend/app/characters.tsx` and the gull rules in `frontend/app/globals.css` | [UI context](../context/ui-context.md) |
| Change the header, footer name or account links | `frontend/app/site.tsx` | `accountLinks`, section IDs in `page.tsx` |
| Change the browser API or its contract | `ask` in `backend/app/main.py` and `askDocument` in `frontend/app/samples.ts` | `backend/tests/test_api.py`, `DOCUMENTS`, allowed origins, `frontend/next.config.ts` |
| Change suggested questions and visuals | `frontend/app/samples.ts`, `frontend/app/icons.tsx`, `frontend/public/cove.svg` and `frontend/public/readyou.svg` | `frontend/tests/samples.test.mjs`, [desktop](design/Cove.png) and [mobile](design/Cove-mobile.png) references |
| Use Supabase or add accounts | `frontend/lib/supabase/` | `frontend/.env.example`, `accountLinks` in `site.tsx`, [access model](../context/architecture.md) |
| Change theme or CSS processing | `frontend/app/globals.css` | `frontend/next.config.ts` and layout font variables |

## Interfaces and tooling

The sole browser page is `/` and the sole API route is `POST /api/ask`. No shared component library, authentication handlers, database schemas or migrations were found. Python modules share Pydantic models directly. [Runtime architecture](../context/architecture.md) traces their contracts.

- `backend/test_files/` holds DOCX inputs, JSONL cases and an existing result. These support manual checks and model evaluation, and the API serves the documents in `documents/`.
- `backend/tests/test_api.py` checks the API with local doubles and keeps its temporary files in the Git-ignored `backend/tests/.tmp/`. No backend dependency manifest was found.
- `frontend/package.json` and `frontend/package-lock.json` define npm dependencies and scripts. `frontend/tsconfig.json` and `frontend/eslint.config.mjs` configure TypeScript and ESLint. `frontend/components.json` lets the shadcn CLI fetch Supabase blocks. `frontend/README.md` covers starter development.
- No CI workflows found. See [verified checks](../AGENTS.md#commands), [progress](../context/progress-tracker.md) and [worklog](worklog.md).
