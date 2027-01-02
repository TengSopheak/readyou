# Python backend

Follow [root instructions](../AGENTS.md) and [pipeline contracts](../context/architecture.md). Run from the workspace root. With `backend/.venv` active, use `python -m backend.app.main --help` or `python -m backend.app.main chunks backend/test_files`. See root for verified PowerShell equivalents.

- `app/main.py` owns FastAPI, dotenv, provider wiring and console output. Keep new behavior callable independently of the legacy argument parser. Preserve JSON stdout, diagnostics on stderr and error exit codes.
- `app/ingestion.py` owns extraction and word windows. Test invalid overlap, page boundaries, empty input and duplicate filenames across folders. Keep relative source paths and unique chunk IDs.
- `app/rag.py` accepts injected embeddings and an optional chat model. Use deterministic doubles to check ranking, empty retrieval, unsupported questions, hostile passages and blank model replies. Inspect actual claims against evidence. Similarity alone cannot establish support.
- `app/evaluation.py` owns JSONL validation, metrics and versioned reports. Check malformed rows, dataset order and collision handling in isolated temporary directories under `tests/.tmp/`. Preserve `test_files/` inputs and prior results.

## Local Cove API

From the workspace root in PowerShell, use the existing environment. The install command documents the additional web dependencies only.

```powershell
.\backend\.venv\Scripts\python.exe -m pip install fastapi==0.170.9 uvicorn==0.58.0
.\backend\.venv\Scripts\python.exe -B -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Run `npm.cmd run dev` from `frontend/` in a second terminal. Cove calls `POST /api/ask` with the selected `document` filename and a trimmed `question` of 1–240 characters. Keep the two filenames in `DOCUMENTS` aligned with `frontend/app/samples.ts`. The service has no authentication. Keep it on loopback. Browser origins are restricted to localhost and 127.0.0.1 on ports 3000, 3107 and 8000.

Each process lazily builds one index per selected file and rebuilds it after a modification time change. Responses contain `text` and ranked `evidence`. These are candidate passages. An explicit abstention returns an empty list. Check missing or invalid files, concurrent first requests, cross-document isolation and provider failures with local doubles before live tests.

## Provider access

Configure `OPENAI_API_KEY` locally (see root `.env.example`). API questions, CLI answers and evaluations can send document text and questions externally and incur charges. Use only approved documents and questions.

```text
python -m backend.app.main ask DOCUMENT_PATH "QUESTION"
python -m backend.app.main evaluate DOCUMENT_PATH DATASET_PATH --retrieval-only
```

Replace uppercase inputs with local paths and question text. Omit `--retrieval-only` for full scoring. Both evaluation modes write a new report. API tests in `tests/test_api.py` use the standard `unittest` runner and local doubles. Run `python -B -m unittest backend.tests.test_api` from the workspace root after route changes. Tests must create temporary files in the Git-ignored `tests/.tmp/`, not the system temp folder (see [workspace boundary](../AGENTS.md#workspace-boundary)).
