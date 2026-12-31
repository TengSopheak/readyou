"""Evaluate the RAG pipeline with DeepEval metrics."""

import json
import re
from collections.abc import Iterable
from pathlib import Path

from deepeval import evaluate
from deepeval.evaluate import CacheConfig, DisplayConfig
from deepeval.evaluate.types import EvaluationResult, TestResult
from deepeval.metrics import (
    AnswerRelevancyMetric,
    ContextualPrecisionMetric,
    ContextualRecallMetric,
    ContextualRelevancyMetric,
    FaithfulnessMetric,
    GEval,
)
from deepeval.models import DeepEvalBaseLLM
from deepeval.test_case import LLMTestCase, SingleTurnParams
from pydantic import BaseModel, Field

from .rag import RAGPipeline

RESULT_FILENAME = re.compile(r"result_v([0-9]+)\.jsonl?")


class EvaluationCase(BaseModel, frozen=True, str_strip_whitespace=True):
    """A question and its known answer, used as the scoring reference."""

    question: str = Field(min_length=1)
    expected_answer: str = Field(min_length=1)


def load_cases(path: str | Path) -> list[EvaluationCase]:
    """Read one question and expected_answer per line from a JSONL file."""
    cases = []
    with Path(path).open(encoding="utf-8-sig") as dataset:
        for number, line in enumerate(dataset, start=1):
            if not line.strip():
                continue
            try:
                row = json.loads(line)
                if isinstance(row, dict) and row.get("expected_answer") is None:
                    # Older datasets put the reference answer first in an answers list.
                    answers = row.get("answers")
                    if isinstance(answers, list) and answers:
                        row["expected_answer"] = answers[0]
                cases.append(EvaluationCase.model_validate(row))
            except ValueError as error:
                raise ValueError(f"{path}, line {number}: {error}") from error
    return cases


def evaluate_rag(
    cases: Iterable[EvaluationCase],
    pipeline: RAGPipeline,
    *,
    top_k: int = 5,
    retrieval_only: bool = False,
    judge_model: str | DeepEvalBaseLLM | None = None,
) -> EvaluationResult:
    """Score the retrieved passages and, unless retrieval_only is set, the answers."""
    tests = []
    for case in cases:
        if retrieval_only:
            evidence = pipeline.retrieve(case.question, top_k=top_k)
            answer = None
        else:
            response = pipeline.answer(case.question, top_k=top_k)
            evidence = response.evidence
            answer = response.text
        tests.append(
            LLMTestCase(
                input=case.question,
                expected_output=case.expected_answer,
                actual_output=answer,
                retrieval_context=[hit.chunk.text for hit in evidence],
            )
        )
    if not tests:
        raise ValueError("At least one evaluation case is required.")

    metrics = [
        ContextualRelevancyMetric(model=judge_model),
        ContextualPrecisionMetric(model=judge_model),
        ContextualRecallMetric(model=judge_model),
    ]
    if not retrieval_only:
        metrics.extend([
            AnswerRelevancyMetric(model=judge_model),
            GEval(
                name="Correctness",
                model=judge_model,
                evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.EXPECTED_OUTPUT],
                evaluation_steps=[
                    "Compare the actual answer with the expected answer for factual accuracy.",
                    "Penalize incorrect claims and missing key facts from the expected answer.",
                    "Accept paraphrases that preserve the facts in the expected answer.",
                ],
            ),
            FaithfulnessMetric(model=judge_model),
        ])
    return evaluate(
        test_cases=tests,
        metrics=metrics,
        display_config=DisplayConfig(
            print_results=False, show_indicator=False, inspect_after_run=False
        ),
        cache_config=CacheConfig(write_cache=False),
    )


def _results_in_dataset_order(report: EvaluationResult) -> list[TestResult]:
    # DeepEval can finish later questions first when it evaluates them concurrently.
    return sorted(
        report.test_results, key=lambda case: case.index if case.index is not None else float("inf")
    )


def format_evaluation_log(report: EvaluationResult) -> list[list[dict]]:
    """Return the requested metric fields for each question in dataset order."""
    fields = {
        "name", "threshold", "success", "score", "reason", "evaluation_model",
        "evaluation_cost", "input_tokens", "output_tokens",
    }
    return [
        [metric.model_dump(mode="json", include=fields, by_alias=False) for metric in case.metrics_data or []]
        for case in _results_in_dataset_order(report)
    ]


def _report_text(value: str | list | None) -> str | list | None:
    """Show multiline text as an array so each line is visible in the report."""
    if isinstance(value, str) and "\n" in value:
        return value.split("\n")
    return value


def save_evaluation_answers(report: EvaluationResult, dataset: str | Path) -> Path:
    """Save each question and both answers in a versioned JSON file beside the dataset."""
    rows = [
        {
            "question": _report_text(case.input),
            "expected_answer": _report_text(case.expected_output),
            "actual_answer": _report_text(case.actual_output),
        }
        for case in _results_in_dataset_order(report)
    ]
    folder = Path(dataset).parent
    # Include legacy JSONL reports when choosing the next version.
    version = 1
    for path in folder.iterdir():
        match = RESULT_FILENAME.fullmatch(path.name)
        if match:
            version = max(version, int(match[1]) + 1)

    while True:
        result_path = folder / f"result_v{version}.json"
        try:
            # Exclusive creation leaves earlier runs intact even if two runs finish together.
            result_file = result_path.open("x", encoding="utf-8", newline="\n")
        except FileExistsError:
            version += 1
            continue

        try:
            with result_file:
                json.dump(rows, result_file, ensure_ascii=False, indent=2)
                result_file.write("\n")
        except BaseException:
            result_path.unlink(missing_ok=True)
            raise
        return result_path
