# Progress Tracker

Update after every meaningful implementation change.

## Current Phase

Basic RAG with evaluation implemented locally. Browser integration remains open.

## Current Goal

Make document-only answering reliable and understandable while progressing toward upload and chat.

## Completed

- Local PDF and Word extraction, overlapping chunks and in-memory dense retrieval.
- Single-question generation with evidence, retrieval-only and full evaluation, versioned answers.
- Responsive Cove home page with local example questions, quotations and an insufficient-evidence example.

## In Progress

The [Cove frontend](ui-context.md) is a standalone demo. Live Q&A and uploads remain open.

## Next Up

Suggested first check, pending prioritization, is to test abstention with irrelevant but high-ranking passages. Hybrid retrieval remains optional.

## Open Questions

- Which backend dependency manifest and repeatable test workflow should be adopted?
- How should uploads, user isolation, retention and conversation history work?
- Which evaluation thresholds and unsupported-question cases should gate changes?

## Architecture Decisions

The pipeline reuses a single in-memory index across evaluation cases, avoiding re-indexing within a run. Retrieval-only mode isolates passage scoring from answer generation. Exclusive report creation preserves earlier comparisons.

## Session Notes

See [worklog](../docs/worklog.md) for verification scope. The frontend has its own Git repository. Root and backend files are outside it.
