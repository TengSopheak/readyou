"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Gull } from "./characters";
import { Icon } from "./icons";
import { askDocument, samples, splitBold, type Result } from "./samples";
import { Scene } from "./scene";
import { Mark } from "./site";

/** Applies an update that changes the layout, sliding the question box to its new place. */
function slide(update: () => void) {
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        update();
        return;
    }
    // `ready` rejects when the browser skips the animation. The update itself still runs.
    document.startViewTransition(update).ready.catch(() => undefined);
}

const AskContext = createContext({
    sample: samples[0],
    pending: false,
    askFromSection: (question: string) => { void question; },
});

/** Asks the selected document a question it does not cover, from anywhere inside `Ask`. */
export function AskUnsupported() {
    const { sample, pending, askFromSection } = useContext(AskContext);
    return (
        <button className="outlined" disabled={pending} onClick={() => askFromSection(sample.unsupported)}>
            Try one on the sample document
        </button>
    );
}

/** Renders the live question box and shares it with the landing sections passed as children. */
export function Ask({ children }: { children: ReactNode }) {
    const [sample, setSample] = useState(samples[0]);
    const [result, setResult] = useState<Result | null>(null);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const dialog = useRef<HTMLDialogElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const heading = useRef<HTMLHeadingElement>(null);

    function showHeading(behavior: ScrollBehavior) {
        heading.current?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior });
    }

    async function ask(question: string) {
        const text = question.trim();
        if (!text || pending) return;
        setError("");
        setPending(true);
        if (input.current) input.current.value = text;
        try {
            const answer = await askDocument(sample.file, text);
            slide(() => {
                flushSync(() => {
                    setResult(answer);
                    setPending(false);
                });
                if (input.current) input.current.value = "";
                showHeading("instant");
            });
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Unable to answer. Please try again.");
            setPending(false);
        }
    }

    // Progress and errors appear beside the question box, so bring it into view first.
    function askFromSection(question: string) {
        showHeading("auto");
        ask(question);
    }

    function reset() {
        slide(() => {
            flushSync(() => {
                setError("");
                setResult(null);
            });
            if (input.current) input.current.value = "";
            input.current?.focus({ preventScroll: true });
            window.scrollTo({ top: 0, behavior: "instant" });
        });
    }

    const suggestions = sample.questions.filter(item => item !== result?.question).slice(0, 2);

    return (
        <AskContext value={{ sample, pending, askFromSection }}>
            <div id="ask" className="cove relative isolate overflow-hidden">
                <Scene sailing={pending} />
                <div className="hero mx-auto text-center">
                    {result ? (
                        <article className="result text-left">
                            <Gull className="perch" />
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
                            <h1 ref={heading} tabIndex={-1} className="outline-none">Ask your <em>documents.</em></h1>
                            <p className="lead text-balance">Ask a question and check the passages behind the answer.</p>
                        </>
                    )}
                    <form className="ask bg-white" onSubmit={event => {
                        event.preventDefault();
                        ask(input.current?.value ?? "");
                    }}>
                        {!result && <Gull className="perch" />}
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
                            <button type="button" className="switch min-w-0" disabled={pending}
                                onClick={() => dialog.current?.showModal()}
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
                    {error && <p role="alert" className="mt-3 text-rose-900">{error}</p>}
                    <div className="below" data-pending={pending}>
                        <p role="status" className="status">
                            {pending && <><span className="reading" aria-hidden="true" />{`Looking for an answer in ${sample.title}…`}</>}
                        </p>
                        <div className="questions" role="group" aria-label="Suggested questions">
                            {suggestions.map(question => (
                                <button key={question} disabled={pending} onClick={() => ask(question)}>
                                    <Icon name="diagonal" />{question}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <dialog ref={dialog} aria-labelledby="dialog-title">
                    <div className="mb-[14px] flex items-center justify-between">
                        <h2 id="dialog-title">Sample documents</h2>
                        <button className="quiet" aria-label="Close" onClick={() => dialog.current?.close()}>
                            <Icon name="close" />
                        </button>
                    </div>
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
                </dialog>
            </div>
            {children}
        </AskContext>
    );
}
