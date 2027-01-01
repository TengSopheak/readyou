"""Serve ReadYou with FastAPI or run the local document CLI."""

import json
import sys
from collections.abc import Iterable, Iterator
from contextlib import ExitStack, redirect_stderr, redirect_stdout
from os import devnull, getenv
from pathlib import Path
from threading import Lock

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from openai import APITimeoutError, OpenAIError, RateLimitError
from pydantic import BaseModel, Field
from starlette.middleware.trustedhost import TrustedHostMiddleware

if not __package__:
    # A direct launch needs the project root to find the backend package.
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from backend.app.ingestion import DEFAULT_CHUNK_WORDS, DEFAULT_OVERLAP_WORDS, Chunk, load_chunks
from backend.app.rag import NO_ANSWER, Answer, RAGPipeline

load_dotenv()  # OpenAI reads its credentials from the environment.

DEFAULT_MODEL = "gpt-5.4-mini"
DOCUMENT_ROOT = Path(__file__).resolve().parents[1] / "test_files" / "documents"
DOCUMENTS = {
    name: DOCUMENT_ROOT / name
    for name in ["dana_teng_reflection.docx", "sopheak_teng_intern.docx"]
}
LOCAL_ORIGINS = [
    f"http://{host}:{port}"
    for host in ["localhost", "127.0.0.1"]
    for port in [3000, 3107, 8000]
]
app = FastAPI(title="ReadYou")
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1"])
app.add_middleware(
    CORSMiddleware, allow_origins=LOCAL_ORIGINS, allow_methods=["POST"], allow_headers=["Content-Type"],
)


class Question(BaseModel, extra="forbid", str_strip_whitespace=True):
    """A Cove document identifier and one nonblank question."""

    document: str = Field(min_length=1, max_length=128)
    question: str = Field(min_length=1, max_length=240)


def _build_pipeline(
    chunks: Iterable[Chunk], model_name: str | None, *, retries: int = 2,
) -> RAGPipeline:
    """Index passages with OpenAI and optionally configure answer generation.

    Args:
        chunks: Extracted passages for one index.
        model_name: Chat model, or None for retrieval only.
        retries: Provider retries per call.

    Returns:
        The in-memory retrieval pipeline.
    """
    from langchain_openai import ChatOpenAI, OpenAIEmbeddings

    embeddings = OpenAIEmbeddings(model="text-embedding-3-small", timeout=30.0, max_retries=retries)
    model = None
    if model_name is not None:
        model = ChatOpenAI(
            model=model_name, timeout=30.0, max_retries=retries, use_responses_api=True, store=False,
        )
    return RAGPipeline(chunks, embeddings, model)


_index_locks = {name: Lock() for name in DOCUMENTS}
_pipelines: dict[str, RAGPipeline] = {}
_modified: dict[str, int] = {}


def _document_pipeline(name: str) -> RAGPipeline:
    """Reuse a document index until the file changes, building it once per worker.

    Args:
        name: Server-approved document name.

    Returns:
        An index containing only the selected document.

    Raises:
        HTTPException: The file is unavailable, empty or unreadable.
    """
    path = DOCUMENTS[name]
    with _index_locks[name]:
        if not path.is_file() or path.resolve().parent != DOCUMENT_ROOT:
            raise HTTPException(404, "Document unavailable.")
        modified = path.stat().st_mtime_ns
        if _modified.get(name) != modified:
            try:
                chunks = list(load_chunks(path))
            except ValueError as error:
                raise HTTPException(422, "Unable to read the document.") from error
            if not chunks:
                raise HTTPException(422, "The document has no readable text.")
            _pipelines[name] = _build_pipeline(chunks, DEFAULT_MODEL, retries=0)
            _modified[name] = modified
        return _pipelines[name]


@app.post("/api/ask")
def ask(question: Question, request: Request, response: Response) -> Answer:
    """Answer a local Cove question using only the selected document.

    Args:
        question: Validated document and question.
        request: Incoming HTTP request used to restrict browser origins.
        response: Outgoing response with caching disabled.

    Returns:
        The answer and ranked passages, with no passages shown for abstentions.

    Raises:
        HTTPException: Invalid access, unavailable document or provider failure.
    """
    origin = request.headers.get("origin")
    if origin is not None and origin not in LOCAL_ORIGINS:
        raise HTTPException(403, "Origin not allowed.")
    if question.document not in DOCUMENTS:
        raise HTTPException(404, "Document unavailable.")
    if not getenv("OPENAI_API_KEY", "").strip():
        raise HTTPException(503, "The answer provider is not configured.")
    response.headers["Cache-Control"] = "no-store"
    try:
        pipeline = _document_pipeline(question.document)
        result = pipeline.answer(question.question)
    except APITimeoutError as error:
        raise HTTPException(504, "The answer provider timed out.") from error
    except RateLimitError as error:
        raise HTTPException(429, "The answer provider is busy. Try again later.") from error
    except OpenAIError as error:
        raise HTTPException(502, "The answer provider is unavailable.") from error
    except OSError as error:
        raise HTTPException(503, "Unable to access the document.") from error
    except RuntimeError as error:
        raise HTTPException(502, "Unable to generate an answer.") from error
    if result.text == NO_ANSWER:
        return Answer(text=NO_ANSWER, evidence=[])
    return result


PROGRAM = "python -m backend.app.main"
COMMAND_INPUTS = {
    "chunks": ["document_path"],
    "ask": ["document_path", "question"],
    "evaluate": ["document_path", "dataset"],
}
OPTION_HELP = {
    "--chunk-words": "Maximum words per passage.",
    "--overlap-words": "Words shared by neighboring passages.",
    "--top-k": "Maximum passages to retrieve.",
    "--model": "OpenAI answer model.",
    "--retrieval-only": "Score retrieved passages only.",
    "--judge-model": "Model that DeepEval uses to score results.",
}


class RunSettings(BaseModel, frozen=True):
    """Validated input paths and options for one command."""

    command: str
    document_path: str
    question: str = ""
    dataset: str = ""
    chunk_words: int = DEFAULT_CHUNK_WORDS
    overlap_words: int = DEFAULT_OVERLAP_WORDS
    top_k: int = 5
    model: str = DEFAULT_MODEL
    retrieval_only: bool = False
    judge_model: str | None = None


def _command_options(command: str) -> dict[str, type]:
    options = {"--chunk-words": int, "--overlap-words": int}
    if command in {"ask", "evaluate"}:
        options.update({"--top-k": int, "--model": str})
    if command == "evaluate":
        options.update({"--retrieval-only": bool, "--judge-model": str})
    return options


def _usage(command: str = "") -> str:
    if not command:
        return f"Usage: {PROGRAM} {{chunks,ask,evaluate}} [options]"
    inputs = " ".join(COMMAND_INPUTS[command])
    return f"Usage: {PROGRAM} {command} {inputs} [options]"


def _show_help(command: str = "") -> None:
    print(_usage(command))
    if not command:
        print("\nCommands\n  chunks    Show extracted passages.\n"
              "  ask       Answer a question from the documents.\n"
              "  evaluate  Score answers and save a versioned report.")
    else:
        print("\nInputs\n  document_path  PDF, Word document, or folder.")
        if command == "ask":
            print("  question       Question to answer.")
        elif command == "evaluate":
            print("  dataset        JSONL file with questions and expected answers.")
        print("\nOptions")
        for name, value_type in _command_options(command).items():
            suffix = "" if value_type is bool else " INT" if value_type is int else " NAME"
            print(f"  {name + suffix:23} {OPTION_HELP[name]}")
    print("  -h, --help     Show this help.")


def _is_option(word: str) -> bool:
    # Let negative numbers reach the same numeric validation as other values.
    return word.startswith("-") and word != "-" and not word[1:].replace(".", "", 1).isdecimal()


def _read_option(
    word: str, pending: Iterator[str], options: dict[str, type], values: dict[str, str | int | bool]
) -> None:
    """Read a flag or option value, including unique prefixes and inline values."""
    parts = word.split("=", maxsplit=1)
    name = parts[0]
    if name not in options:
        matches = [option for option in options if name.startswith("--") and option.startswith(name)]
        if len(matches) != 1:
            raise ValueError(f"Unknown or ambiguous option: {name}")
        name = matches[0]

    value_type = options[name]
    field = name[2:].replace("-", "_")
    inline_value = len(parts) > 1
    if value_type is bool:
        if inline_value:
            raise ValueError(f"{name} does not take a value.")
        values[field] = True
        return

    value = parts[1] if inline_value else next(pending, None)
    if value is None or (not inline_value and _is_option(value)):
        raise ValueError(f"{name} requires a value.")
    try:
        values[field] = value_type(value)
    except ValueError as error:
        raise ValueError(f"{name} requires a whole number: {value}") from error


def _read_settings(words: list[str]) -> RunSettings | None:
    """Read the command, its required inputs, and its named options."""
    pending = iter(words)
    command = next(pending, "")
    if command in {"-h", "--help"}:
        _show_help()
        return None
    if command not in COMMAND_INPUTS:
        detail = f"Unknown command: {command}" if command else "Choose chunks, ask, or evaluate."
        raise ValueError(detail)

    options = _command_options(command)
    inputs = []
    values = {}
    for word in pending:
        if word == "--":
            # Every token after this separator is literal, including paths starting with a dash.
            inputs.extend(pending)
            break
        if word in {"-h", "--help"}:
            _show_help(command)
            return None
        if _is_option(word):
            _read_option(word, pending, options, values)
        else:
            inputs.append(word)

    names = COMMAND_INPUTS[command]
    if len(inputs) != len(names):
        raise ValueError(f"{command} needs these inputs: {', '.join(names)}.")
    return RunSettings(command=command, **dict(zip(names, inputs)), **values)


def _console_words() -> list[str]:
    """Return the words after Python's startup options and launch target."""
    pending = iter(sys.orig_argv[1:])
    for word in pending:
        if word == "--":
            next(pending, None)  # The next word is the script or stdin marker.
            break
        if word == "-" or not word.startswith("-"):
            break
        if word == "--check-hash-based-pycs":
            next(pending, None)
        if word.startswith("--"):
            continue

        # Short flags may be grouped, as in -Bm. These four can take a value.
        for index, flag in enumerate(word[1:], start=1):
            if flag not in {"c", "m", "W", "X"}:
                continue
            if index == len(word) - 1:
                next(pending, None)
            if flag in {"c", "m"}:
                return list(pending)
            break
    return list(pending)


def _run_with_models(settings: RunSettings, chunks: Iterable[Chunk]) -> dict | list[list[dict]]:
    """Use OpenAI models to answer a question or run a DeepEval report."""
    try:
        with ExitStack() as output:
            if settings.command == "evaluate":
                # Keep model and DeepEval status messages out of the metric log on stdout.
                sink = output.enter_context(open(devnull, "w", encoding="utf-8"))
                output.enter_context(redirect_stdout(sink))
                output.enter_context(redirect_stderr(sink))

            pipeline = _build_pipeline(chunks, None if settings.retrieval_only else settings.model)
            if settings.command == "ask":
                return pipeline.answer(settings.question, top_k=settings.top_k).model_dump(mode="json")

            from backend.app.evaluation import (
                evaluate_rag, format_evaluation_log, load_cases, save_evaluation_answers,
            )

            report = evaluate_rag(
                load_cases(settings.dataset), pipeline, top_k=settings.top_k,
                retrieval_only=settings.retrieval_only, judge_model=settings.judge_model,
            )
    except OpenAIError as error:
        raise RuntimeError(f"OpenAI error: {error}") from error

    result_path = save_evaluation_answers(report, settings.dataset)
    print(f"Saved answers to {result_path}", file=sys.stderr)
    return format_evaluation_log(report)


def main(words: list[str] | None = None) -> None:
    """Run a command from the console or a supplied list and print its JSON result."""
    if words is None:
        words = _console_words()
    try:
        settings = _read_settings(words)
    except ValueError as error:
        command = words[0] if words and words[0] in COMMAND_INPUTS else ""
        print(f"{_usage(command)}\nError: {error}", file=sys.stderr)
        sys.exit(2)
    if settings is None:
        return

    try:
        chunks = load_chunks(
            settings.document_path, chunk_words=settings.chunk_words, overlap_words=settings.overlap_words,
        )
        if settings.command == "chunks":
            result = [chunk.model_dump(mode="json") for chunk in chunks]
        else:
            result = _run_with_models(settings, chunks)
        print(json.dumps(result, indent=2))
    except Exception as error:
        if not isinstance(error, ImportError | OSError | RuntimeError | ValueError):
            raise
        print(f"Error: {error}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
