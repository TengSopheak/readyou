# Progress Tracker

Update after every meaningful implementation change.

## Current Phase

Basic RAG with evaluation and a local browser connection. Grounding reliability and upload remain open.

## Current Goal

Make document-only answering reliable and understandable while progressing toward upload and chat.

## Completed

- Local PDF and Word extraction, overlapping chunks and in-memory dense retrieval.
- Single-question generation with evidence, retrieval-only and full evaluation, versioned answers.
- Responsive [Cove frontend](ui-context.md) answering live questions through the local FastAPI service, with API tests.
- Landing page sections around the question box, with placeholder log in and sign up links, step diagrams, a claim check, a lighthouse decline scene, a data crossing map, scene motion, characters and a full-width footer name.

- Supabase packages, environment values and browser and server clients in the frontend. No page uses them yet.

## In Progress

Uploads remain open.

## Next Up

Fix unreliable abstention, pending prioritization. Observed on 2027-01-01 with `gpt-5.4-mini`:

- "Who is Prerng Rean for?" against the internship report, which never mentions it, once produced an invented answer in 12 tries.
- Some abstentions are reworded or use a typographic apostrophe. They miss the exact `NO_ANSWER` match, so the page shows passages under them.

Measure any prompt change with repeated trials. Adding one formatting sentence to `SYSTEM_PROMPT` lowered exact abstention from 28 to 21 of 30, so it was reverted. Hybrid retrieval remains optional.

## Open Questions

- Which backend dependency manifest and repeatable test workflow should be adopted?
- How should uploads, user isolation, retention and conversation history work?
- How should accounts work with Supabase Auth, where should log in and sign up lead, and which pages should require a session?
- Which evaluation thresholds and unsupported-question cases should gate changes?

## Architecture Decisions

The pipeline reuses a single in-memory index across evaluation cases, avoiding re-indexing within a run. Retrieval-only mode isolates passage scoring from answer generation. Exclusive report creation preserves earlier comparisons.

## Session Notes

See [worklog](../docs/worklog.md) for verification scope. The workspace root is one Git repository. `backend/test_files/` is ignored, so a fresh clone lacks the two documents the API serves.
