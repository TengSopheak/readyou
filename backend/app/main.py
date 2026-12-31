"""Run the backend with python -m backend.app.main."""

import json
import sys
from collections.abc import Iterable, Iterator
from contextlib import ExitStack, redirect_stderr, redirect_stdout
from os import devnull
from pathlib import Path

from dotenv import load_dotenv
from pydantic import BaseModel

if not __package__:
    # A direct launch needs the project root to find the backend package.
    sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from backend.app.ingestion import DEFAULT_CHUNK_WORDS, DEFAULT_OVERLAP_WORDS, Chunk, load_chunks

load_dotenv()  # OpenAI reads its credentials from the environment.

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
    model: str = "gpt-5.4-mini"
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
    from langchain_openai import ChatOpenAI, OpenAIEmbeddings
    from openai import OpenAIError

    from backend.app.rag import RAGPipeline

    try:
        with ExitStack() as output:
            if settings.command == "evaluate":
                # Keep model and DeepEval status messages out of the metric log on stdout.
                sink = output.enter_context(open(devnull, "w", encoding="utf-8"))
                output.enter_context(redirect_stdout(sink))
                output.enter_context(redirect_stderr(sink))

            embeddings = OpenAIEmbeddings(model="text-embedding-3-small", timeout=30.0)
            model = None
            if not settings.retrieval_only:
                model = ChatOpenAI(model=settings.model, timeout=30.0, use_responses_api=True, store=False)
            pipeline = RAGPipeline(chunks, embeddings, model)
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
