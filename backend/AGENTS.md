# Python backend

Follow [root instructions](../AGENTS.md) and [pipeline contracts](../context/architecture.md). Run from the workspace root. With `backend/.venv` active, use `python -m backend.app.main --help` or `python -m backend.app.main chunks backend/test_files`. See root for verified PowerShell equivalents.

- `app/main.py` owns dotenv, provider wiring and console output. Keep new behavior callable independently of the legacy argument parser. Preserve JSON stdout, diagnostics on stderr and error exit codes.
- `app/ingestion.py` owns extraction and word windows. Test invalid overlap, page boundaries, empty input and duplicate filenames across folders. Keep relative source paths and unique chunk IDs.
- `app/rag.py` accepts injected embeddings and an optional chat model. Use deterministic doubles to check ranking, empty retrieval, unsupported questions, hostile passages and blank model replies. Inspect actual claims against evidence. Similarity alone cannot establish support.
- `app/evaluation.py` owns JSONL validation, metrics and versioned reports. Check malformed rows, dataset order and collision handling in isolated temporary directories. Preserve `test_files/` inputs and prior results.

Unrun provider commands with the environment active and `OPENAI_API_KEY` configured locally (see root `.env.example`). Use only approved documents and questions. Both can send data externally and incur charges.

```text
python -m backend.app.main ask DOCUMENT_PATH "QUESTION"
python -m backend.app.main evaluate DOCUMENT_PATH DATASET_PATH --retrieval-only
```

Replace uppercase inputs with local paths and question text. Omit `--retrieval-only` for full scoring. Both evaluation modes write a new report. No standalone backend test runner configuration was found.
