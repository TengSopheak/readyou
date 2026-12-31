# AI Workflow Rules

## Approach

Read [root rules](../AGENTS.md), scoped instructions and relevant context first. Trace the current behavior in source. Define a small observable outcome and its failure cases. Explain how the change works and how to check it.

## Scoping Rules

- Work on one feature unit at a time in small, verifiable increments.
- Keep unrelated system boundaries separate. Preserve document-only grounding throughout.

## When to Split Work

Separate UI work from unrelated retrieval changes, ingestion tuning from judge changes and defined behavior from unresolved product decisions. Split units that cannot be checked end to end quickly. For RAG experiments, keep inputs and other settings fixed so results are interpretable.

## Handling Missing Requirements

Do not invent product behavior. Record missing requirements in [progress](progress-tracker.md) before continuing. Resolve ambiguities with the user and update relevant context before implementing dependent behavior.

## Protected Files

Unless explicitly instructed, leave dependency internals (`frontend/node_modules/`, `backend/.venv/`), generated Next output and existing evaluation datasets and reports untouched. Keep credentials private.

## Keeping Docs in Sync

Maintain relevant context for architecture, boundaries, storage, standards and feature scope in the same task. Follow root maintenance rules for maps, instructions and worklog.

## Before Moving to the Next Unit

1. Verify the unit end to end within scope, including failure cases.
2. Check [invariants](architecture.md) and review the diff.
3. Update `progress-tracker.md` for meaningful implementation changes.
4. For frontend implementation, run `npm run build` from `frontend/` and confirm success. Report any blocked checks.
