# Architecture Context

## Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Interface | Next.js 16, React 19, TypeScript, Tailwind 4 | Starter page |
| Backend | Python, Pydantic, python-dotenv | Local commands, validated models and environment |
| Extraction | PyMuPDF, Kreuzberg | PDF pages and Word text |
| Retrieval and answers | LangChain, OpenAI | In-memory vector search and chat |
| Evaluation | DeepEval | Reference-based and context-based metrics |

## System Boundaries

- `frontend/app/` renders the browser shell without a backend connection.
- `backend/app/main.py` composes providers and runs commands.
- `backend/app/ingestion.py` produces chunks. `backend/app/rag.py` indexes, retrieves and answers.
- `backend/app/evaluation.py` consumes the pipeline and writes reports.

## Storage Model

Local documents and JSONL cases are inputs. The index lives only in a pipeline instance. Evaluation writes versioned JSON beside its dataset. No database, schema migrations, upload storage or conversation store found.

## Auth and Access Model

Local filesystem access determines which inputs can be read. Provider credentials enable model calls. No user identity, ownership checks or tenant isolation exist. Do not expose local path selection as a public upload mechanism.

## Invariants

1. Only supplied evidence may support answers. Abstention on irrelevant hits is a prompt requirement, not independently enforced.
2. Keep document text separate from system instructions.
3. Preserve unique chunk IDs, source paths and PDF page provenance through retrieval.
4. Keep evaluation references out of answer generation and preserve previous reports.

Update when these boundaries or guarantees change. See [runtime details](../docs/architecture.md).
