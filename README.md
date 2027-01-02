# ReadYou

Ask questions about your documents and check the passages behind each answer.

ReadYou is a retrieval-augmented generation (RAG) app. A Next.js web interface sends a question to a FastAPI service, which finds relevant passages in one document and asks an OpenAI model to answer from those passages only. It is also a learning project: the pipeline is small enough to read, run and measure.

> **Status:** for local, single-user use. There is no login or upload, and answers are not always reliable. Read [Known limitations](#known-limitations) before relying on one.

## Contents

- [Features](#features)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [Running the app](#running-the-app)
- [Command-line tools](#command-line-tools)
- [API reference](#api-reference)
- [Testing](#testing)
- [Project structure](#project-structure)
- [Security and privacy](#security-and-privacy)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

## Features

- Question answering over one selected document at a time, in the browser or the terminal.
- Ranked source passages returned with each answer.
- An explicit "not enough information" reply when the model finds no support.
- PDF and Word text extraction on your machine.
- Retrieval and answer evaluation with DeepEval.

## How it works

```mermaid
flowchart LR
    Browser["Next.js frontend<br>localhost:3000"] -->|"POST /api/ask"| API["FastAPI service<br>127.0.0.1:8000"]
    API --> Extract["Local text extraction<br>and chunking"]
    Extract --> Index["In-memory vector index"]
    Index <-->|embeddings| OpenAI[("OpenAI API")]
    API <-->|"question and passages"| OpenAI
```

1. Text is extracted from the selected document and split into passages of up to 180 words, with 30 words shared between neighbors.
2. Passages are embedded with `text-embedding-3-small` and held in memory. This happens on the first question for a document, and again after the file changes.
3. The question retrieves the five most similar passages.
4. `gpt-5.4-mini` answers from those passages, with instructions to abstain without support and to ignore instructions found inside them.

See [architecture](context/architecture.md) for data flow and invariants.

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| API | FastAPI, Uvicorn, Pydantic |
| Retrieval and answers | LangChain, OpenAI |
| Extraction | Kreuzberg (Word), PyMuPDF (PDF) |
| Evaluation | DeepEval |

## Getting started

### Prerequisites

- Python 3.12
- Node.js 24 (the Supabase client requires 22 or later)
- An [OpenAI API key](https://platform.openai.com/api-keys) with access to the two models above. Usage is billed to your account.

The commands below use PowerShell on Windows, which is where the project has been tested.

### 1. Clone

```powershell
git clone https://github.com/TengSopheak/readyou.git
cd readyou
```

### 2. Install the backend

Run from the project root. Create the environment with the Python launcher:

```powershell
py -3.12 -m venv backend\.venv
```

Or, if you use [uv](https://docs.astral.sh/uv/), which can download Python 3.12 for you:

```powershell
uv venv --python 3.12 --seed backend\.venv
```

Then install the packages:

```powershell
.\backend\.venv\Scripts\python.exe -m pip install fastapi==0.170.9 uvicorn==0.58.0 pydantic==2.14.4 python-dotenv==1.2.5 openai==3.77.0 langchain-core==1.9.8 langchain-openai==1.8.11 kreuzberg==4.10.4 pymupdf==1.28.2 deepeval==4.3.7 numpy==2.6.0
```

Install the whole list. LangChain's in-memory search needs NumPy but does not install it.

On macOS or Linux (not tested), create the environment with `python3.12 -m venv backend/.venv` and use `backend/.venv/bin/python` in place of `.\backend\.venv\Scripts\python.exe` in every command.

### 3. Install the frontend

```powershell
cd frontend
npm ci
cd ..
```

### 4. Set your API key

```powershell
Copy-Item .env.example .env
```

Open `.env` and replace the placeholder value of `OPENAI_API_KEY`. Git ignores this file. Skip the copy if you already have a `.env`, because it overwrites the file.

**Supabase (optional for now).** The frontend includes Supabase clients, but no page uses them yet, so the app runs without this step. To work on accounts or storage, copy the frontend template and fill in the project URL and publishable key from your Supabase project's **Connect** dialog. Skip the copy if you already have a `frontend\.env.local`.

```powershell
Copy-Item frontend\.env.example frontend\.env.local
```

Both values are sent to the browser. Never put a secret or `service_role` key in that file.

### 5. Add the documents

The web app serves two Word files that are **not in the repository**. Put your copies here, with these exact names:

```text
backend/test_files/documents/dana_teng_reflection.docx
backend/test_files/documents/sopheak_teng_intern.docx
```

To use other documents, change both lists and keep the filenames identical:

- `DOCUMENTS` in [backend/app/main.py](backend/app/main.py)
- `samples` in [frontend/app/samples.ts](frontend/app/samples.ts), which also holds each document's title and suggested questions

## Running the app

The app needs two terminals.

**Terminal 1, backend** (from the project root):

```powershell
.\backend\.venv\Scripts\python.exe -B -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

**Terminal 2, frontend:**

```powershell
cd frontend
npm run dev
```

Open <http://localhost:3000>, pick a document and ask a question. The first question about a document takes longer because its index is built then.

Stop either server with `Ctrl+C`. The backend does not reload on code changes, so restart it after editing Python files or `.env`.

### Production build of the frontend

With the backend running:

```powershell
cd frontend
npm run build
npm start
```

This runs the optimized frontend on your machine. It does not make the app safe to expose on a network. See [Security and privacy](#security-and-privacy).

## Command-line tools

The same pipeline works on any PDF, Word file or folder, without the web app. Run from the project root.

Show the extracted passages. This stays on your machine and needs no API key:

```powershell
.\backend\.venv\Scripts\python.exe -B -m backend.app.main chunks PATH\TO\DOCUMENTS
```

Ask one question:

```powershell
.\backend\.venv\Scripts\python.exe -B -m backend.app.main ask PATH\TO\DOCUMENTS "Your question"
```

Evaluate against a dataset:

```powershell
.\backend\.venv\Scripts\python.exe -B -m backend.app.main evaluate PATH\TO\DOCUMENTS PATH\TO\questions.jsonl
```

The dataset has one JSON object per line:

```json
{"question": "What was built?", "expected_answer": "A math tutor."}
```

A full run scores contextual relevancy, precision and recall, plus answer relevancy, correctness and faithfulness. Add `--retrieval-only` to score retrieval alone. Each run calls OpenAI, prints the scores as JSON and saves the questions and answers to a new `result_vN.json` beside the dataset.

| Option | Commands | Default |
| --- | --- | --- |
| `--chunk-words` | all | 180 |
| `--overlap-words` | all | 30 |
| `--top-k` | `ask`, `evaluate` | 5 |
| `--model` | `ask`, `evaluate` | `gpt-5.4-mini` |
| `--retrieval-only` | `evaluate` | off |
| `--judge-model` | `evaluate` | DeepEval's default |

Add `--help` after a command for its full usage.

## API reference

### `POST /api/ask`

| Field | Type | Rules |
| --- | --- | --- |
| `document` | string | One of the configured filenames, not a path |
| `question` | string | 1 to 240 characters after trimming |

Other fields are rejected. With the backend running:

```powershell
$body = @{ document = "dana_teng_reflection.docx"; question = "Who is Prerng Rean for?" } | ConvertTo-Json
Invoke-RestMethod -Uri http://127.0.0.1:8000/api/ask -Method Post -ContentType "application/json" -Body $body
```

A successful response has this shape:

```json
{
    "text": "The answer.",
    "evidence": [
        {
            "chunk": {
                "id": "dana_teng_reflection.docx#chunk=1",
                "text": "The passage sent to the model.",
                "source": "dana_teng_reflection.docx",
                "page": null
            },
            "score": 0.52
        }
    ]
}
```

`page` is set for PDFs. `evidence` is empty when the reply is exactly the standard abstention sentence.

| Status | Meaning |
| --- | --- |
| 400 | Untrusted `Host` header or rejected CORS preflight |
| 403 | Browser origin not allowed |
| 404 | Unknown or missing document |
| 422 | Invalid request, or a document with no readable text |
| 429 | OpenAI rate limit |
| 502 | OpenAI error, or an empty answer |
| 503 | API key not set, or the file could not be accessed |
| 504 | OpenAI timed out |

Interactive API documentation is at <http://127.0.0.1:8000/docs> while the backend runs.

## Testing

From the project root. These checks make no OpenAI calls:

```powershell
.\backend\.venv\Scripts\python.exe -B -m unittest backend.tests.test_api
```

From `frontend/`:

```powershell
node --test tests/samples.test.mjs
npm run lint
npm run build
```

The tests use doubles in place of OpenAI and the other half of the app. After changing the API contract, also start both servers and ask a question. There is no CI workflow yet.

## Project structure

```text
readyou/
├── backend/
│   ├── app/
│   │   ├── main.py          API, command line and provider setup
│   │   ├── ingestion.py     Text extraction and chunking
│   │   ├── rag.py           Retrieval and answering
│   │   └── evaluation.py    DeepEval metrics and reports
│   ├── tests/               API tests
│   └── test_files/          Local documents and datasets (not in Git)
├── frontend/
│   ├── app/
│   │   ├── page.tsx         The single page and its sections
│   │   ├── ask.tsx          Question box and answers
│   │   └── samples.ts       Document list and API client
│   ├── lib/supabase/        Supabase clients (not used by a page yet)
│   ├── public/              Static assets
│   └── tests/               Client tests
├── context/                 Scope, architecture and conventions
├── docs/                    Project map, worklog and design mockups
└── .env.example             Environment variable template
```

The [project map](docs/project-map.md) says where to make each kind of change.

## Security and privacy

- **Your text leaves your machine.** Embedding sends document text and questions to OpenAI, and answering sends the question with the retrieved passages. Evaluation also sends reference answers and outputs. Use only documents you are allowed to share.
- **Keep the API on loopback.** It has no authentication. It accepts only `localhost` and `127.0.0.1` as hosts, and browser origins on ports 3000, 3107 and 8000. These checks do not replace a login.
- **Keep the key in the backend.** The browser never receives it. Never commit `.env`.
- The API reads only the configured documents, marks answers `Cache-Control: no-store` and turns off OpenAI response storage for its chat calls.

## Known limitations

- **Answers can be wrong.** In testing, a question about a project that the selected document never mentions produced an invented answer once in 12 tries. Check the passages.
- Some abstentions are reworded by the model, and passages then appear under them.
- Passages show what the model was given. They do not prove each claim.
- Two configured documents, with no upload in the browser.
- Each question stands alone. There is no conversation history.
- The index lives in memory and is rebuilt after a restart.
- Scanned PDFs are not read, because there is no OCR.
- Answers show bold text and line breaks. Other Markdown appears as typed.
- The backend has no requirements or lock file. Only the direct packages are pinned, in the install command above.

Current priorities are in the [progress tracker](context/progress-tracker.md).

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "Couldn’t reach ReadYou" | Start the backend. Also check the frontend's address: if port 3000 is busy, Next.js moves to another port, which the API rejects. Free port 3000 and restart. |
| "The document or answer service is unavailable" | Set `OPENAI_API_KEY` in `.env` at the project root, then restart the backend. |
| "This document is unavailable" | Add the file to `backend/test_files/documents/` with the exact name. |
| "The answer provider couldn’t respond" | Check that the key is valid, has credit and can use both models, and that you are online. |
| `Could not import module "backend.app.main"` or `No module named 'backend'` | Run the command from the project root. |
| The page loads but nothing responds | Use `localhost` or `127.0.0.1`. The dev server blocks other hostnames. |

## Contributing

Read [AGENTS.md](AGENTS.md) for the project's rules, including code style, and the notes for the [backend](backend/AGENTS.md) and [frontend](frontend/AGENTS.md). Keep answers grounded in the supplied documents, add tests for both success and failure, and update the related documentation in the same change.

## License

No license has been chosen. Until one is added, default copyright applies and the code may not be reused without the author's permission.
