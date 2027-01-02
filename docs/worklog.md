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

## 2027-01-01 - Landing page

Expanded `/` into the Shoreline landing page: how it works, claim example, declining to answer, data use, questions, closing sign up and footer. Split the page into `page.tsx`, `ask.tsx`, `evidence.tsx` and `site.tsx`. The How it works dialog became page sections. Log in and sign up are empty links by user request. No dependency or backend changes.

ESLint, TypeScript, production build and 5 frontend tests passed. Headless Chrome checked five widths from 320 to 1440 px for overflow, and links, claims, keyboard FAQ, outage, retry, abstention and document switching at 1440 and 360 px with mocked API responses. Live answers, Firefox, Safari and real phones were not tested. Account pages do not exist.

## 2027-01-01 - Landing page motion and visuals

Added step diagrams, a data flow diagram, a chart of the recorded 28 of 30 decline result and a moving landscape. Moved the sun, gulls and boat out of `cove.svg` into `scene.tsx` and added the pre-tinted `cove-dusk.svg`, which replaced a live CSS tint that took about 100 ms in one scroll frame. Answers arrive with a view transition. CSS and browser APIs only, no new dependency or backend change.

ESLint, TypeScript, production build and 5 frontend tests passed. 124 headless Chrome checks passed at 1440 and 360 px with motion on and reduced, using mocked API responses. Layout was also reviewed at 820 px. Median scroll frame was 6 ms, with single frames up to 57 ms where a landscape first paints. Live answers, Firefox, Safari and real phones were not tested.

## 2027-01-01 - Mobile fit, characters and footer name

How it works now fills the section below 760 px, where its drawings had stopped at 320 px. From 520 px each drawing sits beside its text. Added the gull, seal and boat reader in `characters.tsx` and `scene.tsx`, and a full-width READYOU above the footer links. Redesigns of three sections are proposed and not built. No dependency or backend changes.

ESLint, TypeScript, production build and 5 frontend tests passed. 124 headless Chrome checks passed on the production build at 1440 and 360 px with motion on and reduced, using mocked API responses. Eleven widths from 320 to 1920 px had no overflow. Scripted `click()` calls cannot interrupt a smooth scroll in Chrome, even on a bare page, so test section links with real input. Live answers, Firefox, Safari and real phones were not tested.

## 2027-01-01 - Claim, decline and data redesigns

Built the three designs the user picked. The claim section asks the reader to find the one wrong claim (`evidence.tsx`), a lighthouse beam searches the notice before the decline reply (`lighthouse.tsx`) and a sea crossing maps what goes to OpenAI and back (`crossing.tsx`). They replace the highlighted sheet, decline chart, flow boxes and data list. `Boat` in `scene.tsx` is now shared. No dependency or backend changes.

ESLint, TypeScript, production build and 5 frontend tests passed. 128 headless Chrome checks passed on the production build at 1440 and 360 px with motion on and reduced, using mocked API responses. Thirteen widths from 320 to 1920 px had no overflow. Live answers, Firefox, Safari and real phones were not tested.

## 2027-01-01 - Supabase setup

Added `@supabase/supabase-js` 2.121.0, `@supabase/ssr` 0.12.7, the Supabase client block in `frontend/lib/supabase/`, `components.json`, `frontend/.env.example` and two Supabase agent skills. The block's session helper differs from the original in two ways: it sets the cache headers from Supabase's current docs, and it no longer redirects signed-out visitors to `/auth/login`, which does not exist. Nothing calls the clients yet and there is no `proxy.ts`.

ESLint, TypeScript, production build, 5 frontend tests and 8 API tests passed. The live project accepted the publishable key and rejected a wrong one. In a temporary copy with `proxy.ts` and a fake auth server, 10 checks passed: signed-out access, session refresh, cache headers, a forged session and browser sign-in read by the server. Real sign-up, email delivery, tables and row level security were not tested.

## 2027-01-01 - Workspace boundary

Added a rule to the root `AGENTS.md` that limits agents to the project folder. The API tests now create temporary files in the Git-ignored `backend/tests/.tmp/` instead of the system temp folder.

8 API tests passed. A Python audit hook recorded all 8 temporary folders inside the project and no writes outside it, and the folder was empty afterwards. A test run that is killed can leave files there, which are safe to delete.
