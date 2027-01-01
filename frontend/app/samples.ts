export const samples = [
    {
        title: "Reflective Essay",
        file: "dana_teng_reflection.docx",
        unsupported: "How many students used the tutor?",
        questions: [
            "Who is Prerng Rean for?",
            "Why use official exam papers?",
            "What did the database make possible?",
        ],
    },
    {
        title: "Internship Report",
        file: "sopheak_teng_intern.docx",
        unsupported: "How many surveys were completed?",
        questions: [
            "Where was the internship?",
            "Why change the survey forms?",
            "What was the main contribution?",
        ],
    },
];

export type Result = {
    question: string;
    answer: string;
    passages: string[];
};

const apiUrl = "http://127.0.0.1:8000/api/ask";
// A cold index can require separate document embedding, query embedding and chat calls.
const requestTimeout = 100_000;

const errors: Record<number, string> = {
    404: "This document is unavailable. Choose another document.",
    422: "Check your question and make sure the document contains readable text.",
    429: "The answer service is busy. Try again later.",
    502: "The answer provider couldn’t respond. Try again later.",
    503: "The document or answer service is unavailable. Check the backend configuration.",
    504: "The answer service timed out. Try again.",
};

// Paired ** around text, so exponents such as a**2 and names such as **kwargs stay as written.
const boldMarkers = /(?<![\w*])\*\*(?=[^\s*])([^*\n]*[^\s*])\*\*(?![\w*])/;

/** Splits an answer at Markdown bold. Odd positions in the result are the bold runs. */
export function splitBold(text: string): string[] {
    return text.split(boldMarkers);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export async function askDocument(document: string, question: string): Promise<Result> {
    const signal = AbortSignal.timeout(requestTimeout);
    let response: Response;
    let data: unknown;
    try {
        response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ document, question }),
            signal,
        });
        if (response.ok) data = await response.json();
    } catch (error) {
        if (signal.aborted) throw new Error(errors[504], { cause: error });
        if (error instanceof SyntaxError) throw new Error("Invalid server response.", { cause: error });
        throw new Error("Couldn’t reach ReadYou. Check that the backend is running.", { cause: error });
    }

    if (!response.ok) throw new Error(errors[response.status] ?? "Unable to answer. Please try again.");
    if (!isRecord(data) || typeof data.text !== "string" || !data.text.trim() || !Array.isArray(data.evidence)) {
        throw new Error("Invalid server response.");
    }

    const passages = data.evidence.map((hit: unknown) => {
        if (!isRecord(hit) || !isRecord(hit.chunk) || hit.chunk.source !== document ||
            typeof hit.chunk.text !== "string" || !hit.chunk.text.trim()) {
            throw new Error("Invalid document evidence.");
        }
        return hit.chunk.text;
    });
    return { question, answer: data.text, passages };
}
