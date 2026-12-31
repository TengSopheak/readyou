# ReadYou architecture

ReadYou currently runs as a local Python CLI. The Next.js Cove demo has no HTTP connection to the pipeline. Browser uploads and conversational history are product goals.

## Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Interface | Next.js 16, React 19, TypeScript, Tailwind 4 | Local sample Q&A |
| Backend | Python, Pydantic, python-dotenv | Local commands, validated models and environment |
| Extraction | PyMuPDF, Kreuzberg | PDF pages and Word text |
| Retrieval and answers | LangChain, OpenAI | In-memory vector search and chat |
| Evaluation | DeepEval | Reference-based and context-based metrics |

## System Boundaries

- `frontend/app/` renders Cove. The client matches typed or suggested questions against prepared entries in `samples.ts` for the selected document. Answers and quotes are bundled with the page. Reloading resets the selection and question. There is no HTTP client for Q&A.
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

## From local document to evidence

1. `backend/app/main.py` loads dotenv, validates command inputs and passes a chunk iterator to the chosen operation. `chunks` serializes passages locally without building an index.
2. `ingestion.py` reads one file or recursively sorts supported files. PyMuPDF yields text per PDF page without OCR. Kreuzberg extracts Word text as one section with caching disabled. Beyond PDF and DOCX, the suffix filter accepts DOC, DOCM, DOT, DOTX and DOTM. Acceptance alone does not verify extraction quality.
3. Windows contain up to 180 words with 30 shared by default. Overlap must be nonnegative and smaller than size. PDF windows stay on one page. IDs combine relative path, PDF page where applicable and chunk number. Numbering starts at one.
4. `rag.py` rejects duplicate IDs and converts chunks into LangChain documents with source and page metadata. `InMemoryVectorStore` uses OpenAI `text-embedding-3-small`. Each model command constructs a fresh pipeline. Evaluation reuses it across questions.
5. `retrieve` requires a nonblank question and positive `top_k`. It returns up to five scored chunks by default in similarity order. There is no lexical search, reranker or minimum relevance threshold.

## Answer contract and limits

`answer` returns `text` and `evidence` (each hit has `chunk` and `score`). Empty retrieval returns `NO_ANSWER` without calling chat. Otherwise the system prompt requires document-only answers, abstention without support and ignoring embedded instructions. A separate JSON message contains the question and passage texts. The chat default is `gpt-5.4-mini` with Responses API storage disabled and a 30-second client timeout. Blank replies raise an error.

Evidence identifies what the model saw. A high score does not prove a claim. With nonempty hits there is no independent support check or claim-to-source mapping. Test unsupported questions as well as answerable ones.

## Evaluation and data movement

`evaluation.py` reads JSONL rows with nonblank `question` and `expected_answer`, accepting the first legacy `answers` item when the reference is missing or null. Invalid rows report line numbers. Empty case sets are rejected.

- Retrieval-only scores contextual relevance, precision and recall. Full runs add answer relevance, GEval correctness against the reference and faithfulness to evidence.
- DeepEval results are sorted by case index. Metrics go to stdout as JSON. The report path goes to stderr. Both modes write questions, expected and actual answers to a new `result_vN.json` beside the dataset. Retrieval-only supplies no generated answer. Version selection includes older JSONL reports and retries exclusive creation on collisions.
- `OPENAI_API_KEY` is named in root `.env.example`. Embedding calls send document text and queries to the provider. Chat receives retrieved text and the question. Judge calls may include reference answers and outputs. Retrieval-only still uses external services. Treat console output, reports and source documents as sensitive.

## Maintenance

Keep this file current when system boundaries, data flow, storage, APIs, integrations, grounding guarantees or major technical decisions change.
