# ReadYou

## Overview

ReadYou aims to let people upload PDF and DOCX documents and ask questions conversationally. The CLI accepts local files or folders and answers one question at a time. The Cove frontend asks the local API about one of two allow-listed local documents at a time. Upload is not built.

## Goals

1. Ground every factual answer in the supplied documents and abstain without support.
2. Build a reliable, efficient, secure and maintainable application that can scale.
3. Give equal weight to learning AI engineering. Explain why a retrieval or generation change helps and measure its effects.

## Core User Flow

1. Supply a document or collection (by path in the CLI, by choosing an allow-listed file in Cove).
2. Extract text and build a searchable passage index.
3. Ask a question and retrieve relevant passages.
4. Review the answer and evidence or receive an insufficient-information response.

## Features

### Document Q&A

PDF page extraction, Word text extraction, overlapping chunks, dense similarity search and answers with ranked evidence.

### Evaluation

JSONL reference cases support retrieval-only and full DeepEval runs with versioned answer reports.

## Scope

### In Scope

Basic RAG and evaluation today. Upload and conversational interaction are product goals. Hybrid retrieval is a possible future experiment.

### Out of Scope

Answering from general knowledge, outside sources or unsupported guesses. No commitment to a particular future retrieval architecture.

## Success Criteria

Acceptance targets, not verified guarantees.

1. Text-bearing PDF and DOCX inputs yield traceable passages.
2. Supported answers can be checked against returned evidence. Unsupported questions elicit abstention even with superficially similar hits.
3. A fixed document set and dataset allow retrieval quality and answer quality to be assessed separately.
