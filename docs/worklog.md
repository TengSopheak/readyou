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
