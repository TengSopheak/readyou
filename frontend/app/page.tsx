"use client";

import { useRef, useState } from "react";
import { Icon } from "./icons";
import { findExample, samples, type Example } from "./samples";

function Mark() {
    return <span className="size-[35px] shrink-0 bg-[url(/readyou.svg)] bg-cover" aria-hidden="true" />;
}

export default function Home() {
    const [sample, setSample] = useState(samples[0]);
    const [result, setResult] = useState<Example | null>(null);
    const [showHelp, setShowHelp] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);

    function openDialog(help: boolean) {
        setShowHelp(help);
        dialog.current?.showModal();
    }

    function ask(question: string) {
        if (!question.trim()) return;
        dialog.current?.close();
        setResult(findExample(sample, question.trim()));
        if (input.current) input.current.value = "";
        requestAnimationFrame(() => {
            heading.current?.focus({ preventScroll: true });
            window.scrollTo(0, 0);
        });
    }

    function reset() {
        setResult(null);
        if (input.current) input.current.value = "";
        input.current?.focus();
        window.scrollTo(0, 0);
    }

    const suggestions = sample.examples.filter(item => item.question !== result?.question).slice(0, 2);

    return (
        <div className="cove relative isolate min-h-svh overflow-hidden">
            <header className="flex items-center justify-between gap-2">
                <div className="brand inline-flex items-center gap-[9px] font-bold tracking-[-0.055em]">
                    <Mark />ReadYou
                </div>
                <button className="quiet" onClick={() => openDialog(true)} aria-haspopup="dialog">
                    <Icon name="help" />How it works
                </button>
            </header>
            <main className="mx-auto text-center">
                {result ? (
                    <article className="result text-left">
                        <div className="flex items-center justify-between">
                            <button className="quiet" onClick={reset}>
                                <Icon name="back" />New question
                            </button>
                            <Mark />
                        </div>
                        <h1 ref={heading} tabIndex={-1} className="wrap-anywhere outline-none">
                            {result.question}
                        </h1>
                        <p className="answer">{result.answer}</p>
                        {result.quote && (
                            <figure>
                                <blockquote>“{result.quote}”</blockquote>
                                <figcaption>{sample.title} · Excerpt {result.excerpt}</figcaption>
                            </figure>
                        )}
                    </article>
                ) : (
                    <>
                        <h1>Ask your <em>documents.</em></h1>
                        <p className="lead text-balance">Get an answer with the original passage alongside it.</p>
                    </>
                )}
                <form className="ask bg-white" onSubmit={event => {
                    event.preventDefault();
                    ask(input.current?.value ?? "");
                }}>
                    <input
                        ref={input}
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
                        <button type="button" className="switch min-w-0" onClick={() => openDialog(false)}
                            aria-label={`Change document, ${sample.file}`} aria-haspopup="dialog">
                            <Icon name="file" />
                            <span className="truncate max-[366px]:hidden">{sample.file}</span>
                            <span className="truncate min-[366px]:hidden">{sample.title}</span>
                            <Icon name="down" />
                        </button>
                        <button className="send size-[46px] shrink-0 justify-center rounded-full" aria-label="Ask question">
                            <Icon name="up" />
                        </button>
                    </div>
                </form>
                <div className="questions" role="group" aria-label="Sample questions">
                    {suggestions.map(({ question }) => (
                        <button key={question} onClick={() => ask(question)}>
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
                        <p>Choose a sample document and select a suggested question to see the answer and its source.</p>
                        <p>This demo uses prepared answers. Try a question the excerpt can’t answer.</p>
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
                        <p className="hint">This demo uses excerpts only. No files are uploaded.</p>
                    </>
                )}
            </dialog>
        </div>
    );
}
