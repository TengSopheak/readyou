"""Check the browser-facing API with local doubles instead of provider calls.

Run from the workspace root with: python -B -m unittest backend.tests.test_api
"""

import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import httpx
from fastapi.testclient import TestClient
from langchain_core.embeddings import DeterministicFakeEmbedding
from langchain_core.language_models import FakeListChatModel
from openai import APITimeoutError, OpenAIError, RateLimitError

from backend.app import main
from backend.app.ingestion import Chunk
from backend.app.rag import NO_ANSWER, RAGPipeline

ESSAY = "dana_teng_reflection.docx"
REPORT = "sopheak_teng_intern.docx"
FRONTEND = "http://localhost:3000"
# Git-ignored, so test files never leave the project for the system temp folder.
TEMP_ROOT = Path(__file__).resolve().parent / ".tmp"


def _fake_chunks(path: Path) -> list[Chunk]:
    """Build one passage that names the file it came from.

    Args:
        path: Document selected by the API.

    Returns:
        A single passage belonging to that document.
    """
    return [Chunk(id=f"{path.name}#chunk=1", text=f"Passage from {path.name}", source=path.name)]


class AskApiTests(unittest.TestCase):
    """Exercise the request and response contract that the frontend depends on."""

    def setUp(self) -> None:
        """Serve temporary documents through an isolated index cache and a fake model."""
        TEMP_ROOT.mkdir(exist_ok=True)
        folder = tempfile.TemporaryDirectory(dir=TEMP_ROOT)
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name).resolve()
        for name in [ESSAY, REPORT]:
            (self.root / name).write_bytes(b"placeholder")

        self.reply = "A supported answer."
        self.builds = mock.Mock(side_effect=self._fake_pipeline)
        patches = [
            mock.patch.object(main, "DOCUMENT_ROOT", self.root),
            mock.patch.dict(main.DOCUMENTS, {name: self.root / name for name in [ESSAY, REPORT]}, clear=True),
            mock.patch.dict(main._pipelines, clear=True),
            mock.patch.dict(main._modified, clear=True),
            mock.patch.dict(os.environ, {"OPENAI_API_KEY": "test-key"}),
            mock.patch.object(main, "load_chunks", _fake_chunks),
            mock.patch.object(main, "_build_pipeline", self.builds),
        ]
        for patch in patches:
            patch.start()
            self.addCleanup(patch.stop)
        self.client = TestClient(main.app, base_url="http://127.0.0.1")

    def _fake_pipeline(self, chunks: list[Chunk], model_name: str, **options: int) -> RAGPipeline:
        """Index passages locally and answer with the configured reply.

        Args:
            chunks: Passages for one document.
            model_name: Ignored chat model name.
            **options: Ignored provider options.

        Returns:
            A pipeline that never contacts a provider.
        """
        model = FakeListChatModel(responses=[self.reply])
        return RAGPipeline(chunks, DeterministicFakeEmbedding(size=16), model)

    def _ask(self, document: str = ESSAY, question: str = "What was built?", **headers: str) -> httpx.Response:
        """Post one question the way the browser does.

        Args:
            document: Document identifier to send.
            question: Question text to send.
            **headers: Extra request headers, overriding the frontend origin.

        Returns:
            The API response.
        """
        return self.client.post(
            "/api/ask", json={"document": document, "question": question},
            headers={"Origin": FRONTEND, **headers},
        )

    def test_answers_from_only_the_selected_document(self) -> None:
        """Each response carries evidence from its own document and is not cached."""
        for name in [ESSAY, REPORT]:
            response = self._ask(name)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json()["text"], self.reply)
            self.assertEqual([hit["chunk"]["source"] for hit in response.json()["evidence"]], [name])
            self.assertEqual(response.headers["access-control-allow-origin"], FRONTEND)
            self.assertEqual(response.headers["cache-control"], "no-store")

    def test_exact_abstention_returns_no_evidence(self) -> None:
        """The frontend shows no passages when the model abstains."""
        self.reply = NO_ANSWER
        self.assertEqual(self._ask().json(), {"text": NO_ANSWER, "evidence": []})

    def test_index_is_reused_until_the_file_changes(self) -> None:
        """A second question reuses the index and a newer file rebuilds it."""
        self._ask()
        self._ask()
        self.assertEqual(self.builds.call_count, 1)
        # An older recorded time stands in for a file saved after indexing.
        main._modified[ESSAY] -= 1
        self._ask()
        self.assertEqual(self.builds.call_count, 2)

    def test_preflight_allows_only_local_frontends(self) -> None:
        """Both loopback spellings may call the API and other sites may not."""
        allowed = {FRONTEND: 200, "http://127.0.0.1:3000": 200, "http://example.com": 400}
        for origin, status in allowed.items():
            response = self.client.options(
                "/api/ask",
                headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "content-type",
                },
            )
            self.assertEqual(response.status_code, status, origin)

    def test_rejected_requests_never_build_an_index(self) -> None:
        """Bad origins and inputs fail before any document or provider work."""
        self.assertEqual(self._ask(Origin="http://example.com").status_code, 403)
        self.assertEqual(self._ask("../.env").status_code, 404)
        self.assertEqual(self._ask(question="   ").status_code, 422)
        self.assertEqual(self._ask(question="a" * 241).status_code, 422)
        with mock.patch.dict(os.environ, {"OPENAI_API_KEY": " "}):
            self.assertEqual(self._ask().status_code, 503)
        self.builds.assert_not_called()

    def test_unavailable_documents_report_their_cause(self) -> None:
        """A missing file, an unreadable file and an empty file stay distinct."""
        with mock.patch.object(main, "load_chunks", side_effect=ValueError("broken")):
            self.assertEqual(self._ask().status_code, 422)
        with mock.patch.object(main, "load_chunks", return_value=[]):
            self.assertEqual(self._ask().status_code, 422)
        (self.root / ESSAY).unlink()
        self.assertEqual(self._ask().status_code, 404)

    def test_provider_failures_stay_readable_by_the_browser(self) -> None:
        """Each failure keeps its status and CORS header without leaking details."""
        request = httpx.Request("POST", "http://provider.invalid")
        limited = httpx.Response(429, request=request)
        failures = {
            504: APITimeoutError(request=request),
            429: RateLimitError("secret detail", response=limited, body=None),
            502: OpenAIError("secret detail"),
        }
        for status, failure in failures.items():
            self.builds.side_effect = failure
            response = self._ask()
            self.assertEqual(response.status_code, status)
            self.assertEqual(response.headers["access-control-allow-origin"], FRONTEND)
            self.assertNotIn("secret detail", response.text)

    def test_blank_model_reply_is_an_error(self) -> None:
        """An empty answer is never presented as a result."""
        self.reply = " "
        self.assertEqual(self._ask().status_code, 502)


if __name__ == "__main__":
    unittest.main()
