"""Read PDF and Word documents and split their text into searchable passages."""

import re
from collections.abc import Iterator
from pathlib import Path

from pydantic import BaseModel

SUPPORTED_SUFFIXES = {".pdf", ".doc", ".docx", ".docm", ".dot", ".dotx", ".dotm"}
DEFAULT_CHUNK_WORDS = 180
DEFAULT_OVERLAP_WORDS = 30


class Chunk(BaseModel, frozen=True):
    """One passage with its source filename and, for PDFs, its page number."""

    id: str
    text: str
    source: str
    page: int | None = None


def _pdf_pages(path: Path) -> Iterator[str]:
    """Yield page text in reading order, including empty pages."""
    import pymupdf

    try:
        with pymupdf.open(path) as pdf:
            if not pdf.is_pdf or pdf.needs_pass:
                raise ValueError(f"Expected a readable PDF: {path}")
            for page in pdf:
                yield page.get_text(sort=True)
    except pymupdf.FileDataError as error:
        raise ValueError(f"Could not read PDF {path}: {error}") from error


def extract_paragraphs(pdf_path: str | Path) -> list[str]:
    """Return PDF paragraphs in page order, with line breaks folded into spaces."""
    paragraphs = []
    for page in _pdf_pages(Path(pdf_path)):
        for block in re.split(r"\n[ \t]*\n", page):
            paragraph = " ".join(block.split())
            if paragraph:
                paragraphs.append(paragraph)
    return paragraphs


def _word_text(path: Path) -> str:
    """Extract text locally from a Word document or Word template."""
    from kreuzberg import ExtractionConfig, KreuzbergError, extract_file_sync

    # Word 97–2003 documents and templates use the same binary format.
    mime_type = "application/msword"
    if path.suffix.lower() not in {".doc", ".dot"}:
        mime_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"

    try:
        return extract_file_sync(path, mime_type, ExtractionConfig(use_cache=False)).content
    except KreuzbergError as error:
        raise ValueError(f"Could not read Word file {path}: {error}") from error


def _split_text(text: str, size: int, overlap: int) -> Iterator[str]:
    """Yield word windows of up to size words, sharing overlap words at boundaries."""
    words = text.split()
    for start in range(0, len(words), size - overlap):
        end = start + size
        yield " ".join(words[start:end])
        if end >= len(words):
            break  # The final window already contains the remaining words.


def load_chunks(
    document_path: str | Path,
    *,
    chunk_words: int = DEFAULT_CHUNK_WORDS,
    overlap_words: int = DEFAULT_OVERLAP_WORDS,
) -> Iterator[Chunk]:
    """Read a file or scan a folder and yield chunks with stable source IDs.

    PDF chunks stay on one page. Pass chunk_words and overlap_words to control
    the word count and how much text adjacent chunks share.
    """
    if not 0 <= overlap_words < chunk_words:
        raise ValueError("Chunk size must be positive and greater than the overlap.")

    root = Path(document_path)
    if root.is_dir():
        paths = sorted(
            path for path in root.rglob("*")
            if path.suffix.lower() in SUPPORTED_SUFFIXES and path.is_file()
        )
    elif root.is_file() and root.suffix.lower() in SUPPORTED_SUFFIXES:
        paths = [root]
        root = root.parent
    else:
        raise ValueError(f"Expected a PDF, Word document, or folder: {root}")

    for path in paths:
        source = path.relative_to(root).as_posix()
        is_pdf = path.suffix.lower() == ".pdf"
        sections = _pdf_pages(path) if is_pdf else [_word_text(path)]
        for page_number, text in enumerate(sections, start=1):
            page = page_number if is_pdf else None
            section_id = source if page is None else f"{source}#page={page}"
            passages = _split_text(text, chunk_words, overlap_words)
            for number, passage in enumerate(passages, start=1):
                yield Chunk(id=f"{section_id}#chunk={number}", text=passage, source=source, page=page)
