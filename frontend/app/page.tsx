"use client";

import { useRef, useState } from "react";
import { Icon } from "./icons";
import { askDocument, samples, splitBold, type Result } from "./samples";

function Mark() {
    return <span className="size-[35px] shrink-0 bg-[url(/readyou.svg)] bg-cover" aria-hidden="true" />;
}

export default function Home() {
    const [sample, setSample] = useState(samples[0]);
    const [result, setResult] = useState<Result | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [showHelp, setShowHelp] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);

    function openDialog(help: boolean) {
        setShowHelp(help);
        dialog.current?.showModal();
    }

    async function ask(question: string) {
        const text = question.trim();
        if (!text || pending) return;
        dialog.current?.close();
        setError("");
        setPending(true);
        if (input.current) input.current.value = text;
        try {
            const answer = await askDocument(sample.file, text);
            setResult(answer);
            if (input.current) input.current.value = "";
            requestAnimationFrame(() => {
                heading.current?.focus({ preventScroll: true });
                window.scrollTo(0, 0);
            });
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to answer. Please try again.");
        } finally {
            setPending(false);
        }
    }

    function reset() {
        setError("");
        setResult(null);
        if (input.current) input.current.value = "";
        input.current?.focus();
        window.scrollTo(0, 0);
    }

    const suggestions = sample.questions.filter(item => item !== result?.question).slice(0, 2);

    return (
        <div className="cove relative isolate min-h-svh overflow-hidden">
            <header className="flex items-center justify-between gap-2">
                <div className="brand inline-flex items-center gap-[9px] font-bold tracking-[-0.055em]">
                    <Mark />ReadYou
                </div>
                <button className="quiet" disabled={pending} onClick={() => openDialog(true)} aria-haspopup="dialog">
                    <Icon name="help" />How it works
                </button>
            </header>
            <main className="mx-auto text-center">
                {result ? (
                    <article className="result text-left">
                        <div className="flex items-center justify-between">
                            <button className="quiet" disabled={pending} onClick={reset}>
                                <Icon name="back" />New question
                            </button>
                            <Mark />
                        </div>
                        <h1 ref={heading} tabIndex={-1} className="wrap-anywhere outline-none">
                            {result.question}
                        </h1>
                        <p className="answer">
                            {splitBold(result.answer).map((part, index) =>
                                index % 2 ? <strong key={index}>{part}</strong> : part)}
                        </p>
                        {result.passages.length > 0 && (
                            <details key={result.question} className="mt-5 wrap-anywhere">
                                <summary className="cursor-pointer font-medium text-[var(--accent)]">
                                    {sample.title} · Retrieved passages ({result.passages.length})
                                </summary>
                                {result.passages.map((passage, index) => (
                                    <blockquote key={index}>{passage}</blockquote>
                                ))}
                            </details>
                        )}
                    </article>
                ) : (
                    <>
                        <h1>Ask your <em>documents.</em></h1>
                        <p className="lead text-balance">Ask a question and check the passages behind the answer.</p>
                    </>
                )}
                <form className="ask bg-white" onSubmit={event => {
                    event.preventDefault();
                    ask(input.current?.value ?? "");
                }}>
                    <input
                        ref={input}
                        readOnly={pending}
                        className="w-full outline-none"
                        aria-label="Ask about this document"
                        placeholder="Ask about this document…"
                        autoComplete="off"
                        maxLength={240}
                        required
                        pattern=".*\S.*"
                        title="Enter a question"
                    />
                    <div className="flex items-center justify-between gap-4">
                        <button type="button" className="switch min-w-0" disabled={pending} onClick={() => openDialog(false)}
                            aria-label={`Change document, ${sample.file}`} aria-haspopup="dialog">
                            <Icon name="file" />
                            <span className="truncate max-[366px]:hidden">{sample.file}</span>
                            <span className="truncate min-[366px]:hidden">{sample.title}</span>
                            <Icon name="down" />
                        </button>
                        <button disabled={pending} className="send size-[46px] shrink-0 justify-center rounded-full disabled:opacity-60" aria-label="Ask question">
                            <Icon name="up" />
                        </button>
                    </div>
                </form>
                <p role="status" className="mt-3 text-sm text-[var(--sub)] empty:hidden">
                    {pending && `Looking for an answer in ${sample.title}…`}
                </p>
                {error && <p role="alert" className="mt-3 text-rose-900">{error}</p>}
                <div className="questions" role="group" aria-label="Suggested questions">
                    {suggestions.map(question => (
                        <button key={question} disabled={pending} onClick={() => ask(question)}>
                            <Icon name="diagonal" />{question}
                        </button>
                    ))}
                </div>
            </main>
            <dialog ref={dialog} aria-labelledby="dialog-title">
                <div className="mb-[14px] flex items-center justify-between">
                    <h2 id="dialog-title">{showHelp ? "How it works" : "Sample documents"}</h2>
                    <button className="quiet" aria-label="Close" onClick={() => dialog.current?.close()}>
                        <Icon name="close" />
                    </button>
                </div>
                {showHelp ? (
                    <>
                        <p>Choose a document and ask a question. ReadYou sends document text and your question to OpenAI to find passages and generate an answer.</p>
                        <p>Check the retrieved passages before relying on the answer. Try a question the document may not cover.</p>
                        <button className="file" onClick={() => ask(sample.unsupported)}>
                            {sample.unsupported}<Icon name="diagonal" />
                        </button>
                    </>
                ) : (
                    <>
                        {samples.map(item => (
                            <button className="file" key={item.file} aria-pressed={sample === item}
                                onClick={() => {
                                    dialog.current?.close();
                                    if (item !== sample) {
                                        setSample(item);
                                        reset();
                                    }
                                }}>
                                <Icon name="file" />{item.title}
                                {sample === item && <Icon name="check" />}
                            </button>
                        ))}
                        <p className="hint">Each question uses only the selected document.</p>
                    </>
                )}
            </dialog>
        </div>
    );
}
