# Worklog

## 2026-12-31 — Documentation bootstrap

Completed all six `context/` files, added root and backend agent instructions, extended `frontend/AGENTS.md` and created the [project map](project-map.md) and [architecture guide](../context/architecture.md). Documentation only.

CLI help, local extraction (12 chunks from two DOCX files), frontend ESLint and TypeScript passed. No PDF fixture found. Installation, build, live generation and DeepEval were not run. No backend dependency manifest or CI workflow found. Only `frontend/` is Git-tracked in this checkout.

## 2026-12-31 - Frontend cleanup

Replaced the Next.js demo with centered project text, kept only the Tailwind import and removed five SVGs. Verified the favicon checksum, generated HTML and centering rules. Lint, type checking and production build passed with network access for fonts. Browser layouts were not tested.

## 2026-12-31 - Document Q&A design review

Added Cove, Reader and Library mockups and six desktop and mobile previews. Checked switching, sample questions, missing evidence and excerpt navigation in Chromium at five widths from 320 to 1440 px. All 12 passages matched local DOCX extraction. Design selection is pending. The preview uses prepared answers and has no backend connection.

## 2026-12-31 - Cove frontend

Implemented the selected Cove design at `/` with local SVGs, two sample documents and prepared answers. Retired the comparison picker. ESLint, TypeScript, production build, two sample tests and Chromium interactions at five widths passed. No uploads, live Q&A or backend calls.

## 2027-01-01 - Frontend and backend connection

Cove now answers live questions through `POST /api/ask` on the FastAPI service, replacing prepared answers. Added `allowedDevOrigins` so the dev page works on 127.0.0.1, rendering for bold and line breaks in answers, and `backend/tests/test_api.py`.

Verified with 8 API tests, 5 frontend tests, ESLint, TypeScript, production build and headless Chrome against live OpenAI calls on ports 3000 and 3107: both documents, typed and suggested questions, abstention, backend outage and retry, and 1280 and 360 px layouts. Firefox, Safari, real phones and provider outages against the live service were not tested. Abstention is not reliable, see [progress](../context/progress-tracker.md#next-up).

## 2027-01-01 - Project README

Added the root README. Followed its setup on a clean copy without `.env`, documents or installed packages, which showed that `numpy` is required but was missing from the package list. Install (via `uv`), 8 API tests, 5 frontend tests, lint, build, documented error statuses, and the API, `ask` and retrieval-only `evaluate` examples passed. The `py -3.12`, macOS and Linux routes were not run.
